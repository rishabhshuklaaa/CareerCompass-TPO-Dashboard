import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createDemoData } from '../data/mock_data.js';

export async function createDataService(filename) {
  const serverRoot = fileURLToPath(new URL('../../', import.meta.url));
  const path = resolve(serverRoot, filename);
  await mkdir(dirname(path), { recursive: true });
  let state;
  try { state = JSON.parse(await readFile(path, 'utf8')); }
  catch { state = createDemoData(); await writeFile(path, JSON.stringify(state, null, 2)); }
  let writing = Promise.resolve();
  const persist = () => { writing = writing.then(() => writeFile(path, JSON.stringify(state, null, 2))); return writing; };
  return {
    all: () => state,
    students: () => state.students,
    student: (id) => state.students.find(x => x.id === id),
    companies: () => state.companies,
    company: (id) => state.companies.find(x => x.id === id),
    jobs: () => state.jobs.map(job => ({ ...job, company: state.companies.find(c => c.id === job.companyId) || null })),
    job: (id) => { const job = state.jobs.find(x => x.id === id); return job ? { ...job, company: state.companies.find(c => c.id === job.companyId) || null } : undefined; },
    async saveCompany(value) { const i = state.companies.findIndex(x => x.id === value.id); if (i < 0) state.companies.push(value); else state.companies[i] = value; await persist(); return value; },
    async deleteCompany(id) { state.companies = state.companies.filter(x => x.id !== id); state.jobs = state.jobs.filter(x => x.companyId !== id); await persist(); },
    async saveJob(value) { const i = state.jobs.findIndex(x => x.id === value.id); if (i < 0) state.jobs.push(value); else state.jobs[i] = value; await persist(); return value; },
    async setShortlist(item) { if (!state.shortlists.some(x => x.id === item.id)) state.shortlists.push(item); await persist(); return item; },
    async removeShortlist(id) { state.shortlists = state.shortlists.filter(x => x.id !== id); await persist(); },
    isShortlisted: (jobId, studentId) => state.shortlists.some(x => x.jobId === jobId && x.studentId === studentId),
    shortlists: () => state.shortlists,
    async updateRun(run) { state.matchingRuns[run.jobId] = run; await persist(); return run; },
    run: (jobId) => state.matchingRuns[jobId]
  };
}