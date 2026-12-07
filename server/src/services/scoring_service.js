const clamp = score => Math.max(0, Math.min(100, Math.round(Number.isFinite(Number(score)) ? Number(score) : 0)));

export function scoreMatch(student, job, evaluation, eligibility) {
  const required = [...(job.requiredTechnicalSkills || []), ...(job.requiredSoftSkills || [])];
  const requiredCoverage = required.length ? evaluation.matchedSkills.filter(s => required.some(r => r.toLowerCase() === s.toLowerCase())).length / required.length * 100 : evaluation.skillFitScore;
  const preferred = job.preferredTechnicalSkills || [];
  const preferredCoverage = preferred.length ? 100 * (preferred.length - evaluation.missingPreferredSkills.length) / preferred.length : 65;
  const readiness = Number.isFinite(student.readinessScore) ? student.readinessScore : 50;
  const score = clamp(requiredCoverage * 0.40 + preferredCoverage * 0.10 + clamp(evaluation.careerAlignmentScore) * 0.15 + clamp(evaluation.projectRelevanceScore) * 0.15 + clamp(evaluation.experienceRelevanceScore) * 0.10 + readiness * 0.10);
  let category = score >= 75 && eligibility.status === 'Passed' ? 'Ready' : score >= 40 && eligibility.status !== 'Failed' ? 'Partially Ready' : 'Not Ready';
  let categoryReason = category === 'Ready' ? 'Strong job-related fit and all explicit eligibility checks passed.' : category === 'Partially Ready' ? 'Some relevant fit is present; gaps or eligibility verification remain.' : eligibility.status === 'Failed' ? 'At least one explicit mandatory eligibility check failed.' : 'The available evidence shows limited fit or substantial skill gaps.';
  return { matchScore: score, category, categoryReason, scoreBreakdown: { requiredSkillCoverage: Math.round(requiredCoverage), preferredSkillCoverage: Math.round(preferredCoverage), careerAlignment: clamp(evaluation.careerAlignmentScore), projectRelevance: clamp(evaluation.projectRelevanceScore), experienceRelevance: clamp(evaluation.experienceRelevanceScore), jobReadiness: clamp(readiness), weights: { requiredSkillCoverage: 0.4, preferredSkillCoverage: 0.1, careerAlignment: 0.15, projectRelevance: 0.15, experienceRelevance: 0.1, jobReadiness: 0.1 } } };
}
