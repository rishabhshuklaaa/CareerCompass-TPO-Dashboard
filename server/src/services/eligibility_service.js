export function checkEligibility(student, job) {
  const checks = [];
  if (job.eligibleDepartments?.length) {
    const passed = job.eligibleDepartments.includes(student.department);
    checks.push({ criterion: `Department: ${job.eligibleDepartments.join(', ')}`, status: passed ? 'Passed' : 'Failed', evidence: student.department || 'Department not provided' });
  }
  if (job.minCgpa != null) {
    const status = student.cgpa == null ? 'Unknown / Needs Verification' : student.cgpa >= job.minCgpa ? 'Passed' : 'Failed';
    checks.push({ criterion: `Minimum CGPA: ${job.minCgpa}`, status, evidence: student.cgpa == null ? 'CGPA not provided' : `CGPA ${student.cgpa}` });
  }
  const expMatch = String(job.experience || '').match(/(\d+(?:\.\d+)?)\s*[-–]\s*(\d+(?:\.\d+)?)\s*years?/i);
  if (expMatch && Number(expMatch[1]) > 0) {
    const known = (student.internships?.length || 0) + (student.experience?.length || 0);
    checks.push({ criterion: `Experience: ${job.experience}`, status: known ? 'Unknown / Needs Verification' : 'Unknown / Needs Verification', evidence: known ? 'Profile includes experience, but duration needs human verification.' : 'No experience duration provided; cannot verify.' });
  }
  if (job.otherCriteria?.trim()) checks.push({ criterion: job.otherCriteria.trim(), status: 'Unknown / Needs Verification', evidence: 'This free-text requirement needs human review.' });
  const statuses = checks.map(x => x.status);
  const status = statuses.includes('Failed') ? 'Failed' : statuses.includes('Unknown / Needs Verification') ? 'Unknown / Needs Verification' : 'Passed';
  return { status, checks };
}
