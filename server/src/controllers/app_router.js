import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { AppError } from '../utils/errors.js';
import { authMiddleware } from '../middleware/auth_middleware.js';

const asyncRoute = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const modeSchema = z.enum(['groq','mock']).optional();
const companySchema = z.object({ name: z.string().trim().min(2).max(120), website: z.string().max(200).optional().default(''), description: z.string().max(1000).optional().default(''), hrContact: z.string().max(120).optional().default(''), hrEmail: z.string().email().or(z.literal('')).optional().default(''), hrPhone: z.string().max(50).optional().default(''), status: z.enum(['Active','Prospect','Inactive']).default('Active') });
const jobSchema = z.object({ companyId: z.string().min(1), title: z.string().trim().min(2).max(120), description: z.string().max(16000).default(''), experience: z.string().max(160).default(''), requiredTechnicalSkills: z.array(z.string().max(60)).default([]), preferredTechnicalSkills: z.array(z.string().max(60)).default([]), requiredSoftSkills: z.array(z.string().max(60)).default([]), openings: z.coerce.number().int().min(1).max(500).default(1), salary: z.string().max(100).default(''), location: z.string().max(120).default(''), eligibleDepartments: z.array(z.string().max(100)).default([]), minCgpa: z.coerce.number().min(0).max(10).nullable().optional().default(null), otherCriteria: z.string().max(1000).default(''), deadline: z.string().max(40).default(''), status: z.enum(['Active','Closed']).default('Active') });

export function createRouter({ config, data, groq, auth, jdAnalysis, matching, aiLimiter }) {
  const router = Router();
  const protectedApi = Router();
  router.post('/auth/login', asyncRoute(async (req, res) => {
    const body = z.object({ email: z.string().email(), password: z.string().min(1).max(200) }).parse(req.body);
    res.json({ user: auth.login(req, res, body.email, body.password) });
  }));
  router.post('/auth/logout', (req, res) => { auth.logout(req, res); res.json({ ok: true }); });
  router.get('/health', (_req, res) => res.json({ status: 'ok', aiMode: config.aiMode, model: config.aiMode === 'groq' ? config.groqModel : null, apiKeyConfigured: Boolean(config.groqApiKey), timestamp: new Date().toISOString() }));
  router.get('/auth/me', authMiddleware(config.sessionSecret), (req, res) => res.json({ user: req.user }));
  protectedApi.use(authMiddleware(config.sessionSecret));

  protectedApi.get('/students', (req, res) => {
    let rows = data.students();
    const q = String(req.query.q || '').toLowerCase(); if (q) rows = rows.filter(s => `${s.name} ${s.rollNumber} ${s.email}`.toLowerCase().includes(q));
    if (req.query.department) rows = rows.filter(s => s.department === req.query.department);
    if (req.query.academicYear) rows = rows.filter(s => s.academicYear === req.query.academicYear);
    if (req.query.readiness === 'ready') rows = rows.filter(s => s.readinessScore >= 75);
    if (req.query.readiness === 'developing') rows = rows.filter(s => s.readinessScore >= 50 && s.readinessScore < 75);
    if (req.query.readiness === 'needs-support') rows = rows.filter(s => s.readinessScore < 50);
    res.json({ students: rows, total: rows.length });
  });
  protectedApi.get('/students/:id', (req, res) => { const student = data.student(req.params.id); if (!student) throw new AppError(404,'STUDENT_NOT_FOUND','Student not found.'); res.json({ student }); });

  protectedApi.get('/companies', (_req, res) => res.json({ companies: data.companies().map(c => ({ ...c, jobs: data.jobs().filter(j => j.companyId === c.id) })) }));
  protectedApi.post('/companies', asyncRoute(async (req, res) => { const company = await data.saveCompany({ id: randomUUID(), ...companySchema.parse(req.body) }); res.status(201).json({ company }); }));
  protectedApi.put('/companies/:id', asyncRoute(async (req, res) => { if (!data.company(req.params.id)) throw new AppError(404,'COMPANY_NOT_FOUND','Company not found.'); const company = await data.saveCompany({ id: req.params.id, ...companySchema.parse(req.body) }); res.json({ company }); }));
  protectedApi.delete('/companies/:id', asyncRoute(async (req, res) => { if (!data.company(req.params.id)) throw new AppError(404,'COMPANY_NOT_FOUND','Company not found.'); await data.deleteCompany(req.params.id); res.json({ ok: true }); }));

  protectedApi.get('/jobs', (_req, res) => res.json({ jobs: data.jobs() }));
  protectedApi.get('/jobs/:id', (req, res) => { const job = data.job(req.params.id); if (!job) throw new AppError(404,'JOB_NOT_FOUND','Job not found.'); res.json({ job }); });
  protectedApi.post('/jobs', asyncRoute(async (req, res) => { const value = jobSchema.parse(req.body); if (!data.company(value.companyId)) throw new AppError(400,'COMPANY_NOT_FOUND','Select a valid company.'); const job = await data.saveJob({ id: randomUUID(), ...value }); res.status(201).json({ job: data.job(job.id) }); }));
  protectedApi.put('/jobs/:id', asyncRoute(async (req, res) => { if (!data.job(req.params.id)) throw new AppError(404,'JOB_NOT_FOUND','Job not found.'); const value = jobSchema.parse(req.body); if (!data.company(value.companyId)) throw new AppError(400,'COMPANY_NOT_FOUND','Select a valid company.'); const job = await data.saveJob({ id: req.params.id, ...value }); res.json({ job: data.job(job.id) }); }));
  protectedApi.patch('/jobs/:id/status', asyncRoute(async (req, res) => { const job = data.job(req.params.id); if (!job) throw new AppError(404,'JOB_NOT_FOUND','Job not found.'); const { status } = z.object({ status: z.enum(['Active','Closed']) }).parse(req.body); const { company, ...stored } = job; await data.saveJob({ ...stored, status }); res.json({ job: data.job(job.id) }); }));

  protectedApi.post('/ai/analyze-jd', aiLimiter, asyncRoute(async (req, res) => { const body = z.object({ description: z.string().trim().min(30).max(12000), mode: modeSchema }).parse(req.body); res.json(await jdAnalysis.analyze(body.description, body.mode)); }));
  protectedApi.post('/ai/test-connection', aiLimiter, asyncRoute(async (_req, res) => { if (config.aiMode !== 'groq') throw new AppError(409,'GROQ_MODE_DISABLED','Set AI_MODE=groq to test Groq. No connection was attempted.'); res.json({ provider: 'Groq AI', ...(await groq.checkConnection()), checkedAt: new Date().toISOString() }); }));
  protectedApi.post('/ai/match-students', aiLimiter, asyncRoute(async (req, res) => { const body = z.object({ jobId: z.string(), mode: modeSchema }).parse(req.body); const job = data.job(body.jobId); if (!job) throw new AppError(404,'JOB_NOT_FOUND','Job not found.'); if (matching.active(job.id)) return res.status(202).json({ run: matching.active(job.id) }); const run = await matching.start(job, body.mode); res.status(202).json({ run }); }));
  protectedApi.post('/ai/match-students/:jobId/retry', aiLimiter, asyncRoute(async (req, res) => { const job = data.job(req.params.jobId); if (!job) throw new AppError(404,'JOB_NOT_FOUND','Job not found.'); const body = z.object({ studentIds: z.array(z.string()).optional(), mode: modeSchema }).parse(req.body || {}); res.status(202).json({ run: await matching.retry(job, body.studentIds, body.mode) }); }));
  protectedApi.get('/ai/matching-results/:jobId', (req, res) => { const run = matching.result(req.params.jobId); if (!run) throw new AppError(404,'MATCHING_NOT_FOUND','No matching run exists for this job yet.'); const { results, ...summary } = run; res.json({ run: { ...summary, results: Object.values(results) } }); });
  protectedApi.get('/ai/matching-results/:jobId/:studentId', (req, res) => { const result = matching.studentResult(req.params.jobId, req.params.studentId); if (!result) throw new AppError(404,'MATCH_RESULT_NOT_FOUND','No matching result exists for this student.'); res.json({ result }); });

  protectedApi.get('/shortlists', (_req, res) => res.json({ shortlists: data.shortlists() }));
  protectedApi.post('/shortlists', asyncRoute(async (req, res) => { const body = z.object({ jobId: z.string(), studentId: z.string() }).parse(req.body); if (!data.job(body.jobId) || !data.student(body.studentId)) throw new AppError(404,'RECORD_NOT_FOUND','Job or student not found.'); const item = await data.setShortlist({ id: `${body.jobId}:${body.studentId}`, ...body, createdAt: new Date().toISOString() }); res.status(201).json({ shortlist: item }); }));
  protectedApi.delete('/shortlists/:id', asyncRoute(async (req, res) => { await data.removeShortlist(req.params.id); res.json({ ok: true }); }));

  protectedApi.get('/analytics/dashboard', (_req, res) => res.json(buildAnalytics(data)));
  protectedApi.get('/analytics/reports', (_req, res) => res.json(buildAnalytics(data)));
  router.use('/', protectedApi);
  return router;
}

function buildAnalytics(data) {
  const students = data.students(), companies = data.companies(), jobs = data.jobs();
  const average = items => items.length ? Math.round(items.reduce((n,x) => n + x.readinessScore, 0) / items.length) : 0;
  const departments = [...new Set(students.map(s => s.department))].map(name => { const group = students.filter(s => s.department === name); return { department: name, total: group.length, ready: group.filter(s => s.readinessScore >= 75).length, averageReadiness: average(group) }; });
  const interests = Object.entries(students.reduce((acc,s) => { const role=s.careerMapping?.preferredRole || 'Unspecified'; acc[role]=(acc[role]||0)+1; return acc; },{})).map(([name,value])=>({name,value}));
  const readiness = [{ name: 'Ready', value: students.filter(s => s.readinessScore >= 75).length }, { name: 'Developing', value: students.filter(s => s.readinessScore >= 50 && s.readinessScore < 75).length }, { name: 'Needs support', value: students.filter(s => s.readinessScore < 50).length }];
  const runs = Object.values(data.all().matchingRuns || {});
  const placed = students.filter(s => s.placementStatus === 'Placed').length;
  return { kpis: { totalStudents: students.length, mappingCompleted: students.filter(s => s.careerMapping.completed).length, jobReady: students.filter(s => s.readinessScore >= 75).length, activeCompanies: companies.filter(c => c.status === 'Active').length, placements: placed }, departments, interests, readiness, attention: students.filter(s => s.readinessScore < 50 || !s.careerMapping.completed).slice(0, 6).map(s => ({ id:s.id,name:s.name,department:s.department,readinessScore:s.readinessScore,reason:!s.careerMapping.completed?'Career mapping incomplete':'Readiness score needs support' })), activities: students.slice(0, 5).map((s,i)=>({ id:`activity-${s.id}`,name:s.name,action:[s.careerMapping.completed?'completed career mapping':'updated skills','updated readiness profile','added project evidence','completed assessment','refreshed resume'][i],date:s.createdAt })), upcomingJobs: jobs.filter(j=>j.status==='Active').slice(0,5), companyHiring: companies.map(c=>({ name:c.name, openJobs:jobs.filter(j=>j.companyId===c.id&&j.status==='Active').length, openings:jobs.filter(j=>j.companyId===c.id&&j.status==='Active').reduce((n,j)=>n+j.openings,0) })), placementRate: students.length ? Math.round(placed/students.length*100) : 0, mappingCompletionRate: students.length ? Math.round(students.filter(s=>s.careerMapping.completed).length/students.length*100) : 0, matchingRuns: runs.map(r=>({jobId:r.jobId,jobTitle:r.jobTitle,status:r.status,...r.counts,completedAt:r.completedAt})) };
}
