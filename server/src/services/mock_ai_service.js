const normalize = value => String(value || '').toLowerCase().replace(/[^a-z0-9+#. ]/g, ' ').trim();
const has = (text, term) => normalize(text).includes(normalize(term));

export function analyzeJdMock(description) {
  const lines = description.split(/[\n.;]+/).map(line => line.trim()).filter(Boolean);
  const grab = (pattern) => lines.find(line => pattern.test(line)) || '';
  const titleLine = lines.find(line => /developer|engineer|analyst|manager|designer|intern|consultant/i.test(line));
  const tech = ['JavaScript','TypeScript','Node.js','React','Python','Java','SQL','PostgreSQL','AWS','Docker','Linux','CI/CD','REST APIs','Excel','Power BI','Tableau','Machine Learning','Spring Boot','C++','CSS'];
  const soft = ['Communication','Teamwork','Collaboration','Problem solving','Attention to detail','Leadership'];
  const extract = (words) => words.filter(word => has(description, word));
  const exp = grab(/experience|years|internship/i);
  const cgpaText = description.match(/(?:cgpa|gpa)\s*(?:of|>=|at least)?\s*([0-9](?:\.\d)?)/i)?.[1];
  const depts = ['Computer Science','Information Technology','Electronics','Mechanical','Business Analytics'].filter(d => has(description, d));
  return { jobTitle: titleLine ? titleLine.slice(0, 100) : null, requiredTechnicalSkills: extract(tech), preferredTechnicalSkills: [], requiredSoftSkills: extract(soft), experienceRequirements: exp || null, educationRequirements: grab(/degree|graduate|education|bachelor/i) || null, eligibleDepartments: depts, minimumCgpa: cgpaText ? Number(cgpaText) : null, mandatoryCriteria: [], preferredQualifications: [], responsibilities: lines.filter(x => /build|develop|support|analy[sz]e|design|maintain|write|work with/i.test(x)).slice(0, 5), missingOrUnclear: ['Mock extraction uses keyword rules; review each field before saving.'] };
}

export function evaluateStudentMock(student, job) {
  const allSkills = [...(student.technicalSkills || []), ...(student.softSkills || [])];
  const combined = `${allSkills.join(' ')} ${(student.projects || []).map(x => `${x.name} ${x.description} ${(x.technologies || []).join(' ')}`).join(' ')} ${(student.internships || []).map(x => `${x.role} ${x.description}`).join(' ')} ${student.careerMapping?.preferredRole || ''}`;
  const required = [...(job.requiredTechnicalSkills || []), ...(job.requiredSoftSkills || [])];
  const preferred = job.preferredTechnicalSkills || [];
  const matchedSkills = required.filter(s => has(combined, s));
  const missingRequiredSkills = required.filter(s => !has(combined, s));
  const missingPreferredSkills = preferred.filter(s => !has(combined, s));
  const role = normalize(job.title).split(' ')[0];
  const career = has(student.careerMapping?.preferredRole, role) ? 90 : (student.careerMapping?.interests || []).some(x => has(x, role)) ? 72 : 38;
  const projectRelevance = student.projects?.length ? Math.min(92, 45 + (student.projects.some(p => p.technologies?.some(t => has(required.join(' '), t))) ? 45 : 0)) : 15;
  const experienceRelevance = student.internships?.length || student.experience?.length ? 72 : 30;
  const skillFit = required.length ? Math.round(100 * matchedSkills.length / required.length) : 50;
  const evidence = [];
  if (student.technicalSkills?.length) evidence.push(`Listed skills: ${student.technicalSkills.join(', ')}`);
  for (const project of student.projects || []) evidence.push(`Project: ${project.name}; ${project.description}`);
  for (const item of student.internships || []) evidence.push(`Internship: ${item.role} at ${item.company} (${item.duration})`);
  if (!student.projects?.length) evidence.push('Project information is unavailable in this profile.');
  if (!student.internships?.length && !student.experience?.length) evidence.push('Internship and work experience information is unavailable.');
  return { studentId: student.id, skillFitScore: skillFit, careerAlignmentScore: career, projectRelevanceScore: projectRelevance, experienceRelevanceScore: experienceRelevance, matchedSkills, missingRequiredSkills, missingPreferredSkills, evidence, strengths: matchedSkills.slice(0, 4), skillGaps: [...missingRequiredSkills, ...missingPreferredSkills], explanation: matchedSkills.length ? `Profile lists ${matchedSkills.join(', ')}, which overlap with this role's stated requirements.` : 'The available profile contains limited evidence that maps to this job’s stated skills.', suggestedImprovements: missingRequiredSkills.length ? [`Build evidence for ${missingRequiredSkills.slice(0, 3).join(', ')}.`] : ['Add measurable project outcomes and keep the resume current.'] };
}
