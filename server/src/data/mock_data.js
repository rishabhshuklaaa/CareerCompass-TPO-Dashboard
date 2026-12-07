const departments = ['Computer Science', 'Information Technology', 'Electronics', 'Mechanical', 'Business Analytics'];
const roles = ['Backend Developer', 'Frontend Developer', 'Data Analyst', 'Cloud Engineer', 'Product Analyst', 'QA Engineer'];
const techSets = [
  ['JavaScript', 'React', 'Node.js', 'SQL'], ['Java', 'Spring Boot', 'PostgreSQL', 'REST APIs'], ['Python', 'Pandas', 'SQL', 'Power BI'],
  ['AWS', 'Docker', 'Linux', 'CI/CD'], ['TypeScript', 'React', 'CSS', 'Git'], ['Python', 'FastAPI', 'Machine Learning', 'SQL'],
  ['C++', 'Data Structures', 'Git', 'Linux'], ['Excel', 'SQL', 'Tableau', 'Communication']
];
const names = ['Aarav Mehta','Ananya Iyer','Vihaan Patel','Diya Nair','Arjun Rao','Saanvi Shah','Reyansh Kumar','Aadhya Reddy','Advik Singh','Ishita Das','Kabir Joshi','Myra Menon','Atharv Gupta','Kiara Kapoor','Rudra Verma','Sara Khan','Ishaan Kulkarni','Anvi Chawla','Dhruv Bansal','Navya Pillai','Krishna Sethi','Pari Mukherjee','Rohan Desai','Tara Bose','Yash Malhotra','Zoya Ali','Neil Fernandes','Aanya Ghosh','Veer Jain','Mira Shetty','Kian Thomas','Ira Bhatt','Dev Arora','Riya Sen','Om Prakash','Nisha Roy','Samar Khanna','Avni Vora','Harsh Anand','Siya Dutta','Manav Sood','Pihu Bhatia','Ritvik Paul','Amaira Lal','Kush Jadhav'];

export function createDemoData() {
  const students = names.map((name, i) => {
    const skills = techSets[i % techSets.length];
    const completed = i % 7 !== 0;
    const readiness = [82, 68, 54, 91, 43, 75, 61, 88, 36][i % 9];
    const role = roles[i % roles.length];
    const project = i % 10 === 0 ? [] : [{ name: ['Campus Event API', 'Retail Sales Dashboard', 'Smart Study Planner', 'Cloud Notes Service', 'Placement Insights'][i % 5], description: `A student project using ${skills.slice(0, 2).join(' and ')} to solve a practical campus or data problem.`, technologies: skills.slice(0, 3) }];
    return {
      id: `stu-${String(i + 1).padStart(3, '0')}`, name, rollNumber: `CC${2023 + (i % 2)}${String(i + 1).padStart(3, '0')}`,
      email: `${name.toLowerCase().replace(/[^a-z]+/g, '.')}@student.careercompass.edu`, department: i === 24 ? 'Computer Science' : departments[i % departments.length], academicYear: ['2026','2027','2028'][i % 3],
      cgpa: Number((6.4 + ((i * 17) % 35) / 10).toFixed(1)), careerMapping: { completed, interests: [role.replace('Developer','Development'), ['Technology','Analytics','Product'][i % 3]], preferredRole: role, goals: [`Build a career as a ${role}`, 'Contribute to real-world products'], strengths: ['Curiosity','Problem solving'] },
      technicalSkills: skills, softSkills: ['Communication','Teamwork', ...(i % 2 ? ['Adaptability'] : [])], projects: project, internships: i % 8 === 0 ? [] : i % 5 === 0 ? [{ company: 'Campus Innovation Lab', role: 'Student Intern', duration: '8 weeks', description: 'Supported a small product team and documented implementation work.' }] : [], experience: [],
      readinessScore: readiness, resumeStatus: i % 9 === 0 ? 'Missing' : i % 4 === 0 ? 'Needs review' : 'Ready', assessments: { technical: { score: readiness - 4, completed: i % 6 !== 0 }, interview: { score: readiness + 2, completed: i % 5 !== 0 } },
      skillGaps: skills.slice(2, 4), recommendations: ['Practice role-specific problems','Add evidence of project impact'], createdAt: new Date(Date.UTC(2026, 0, 1 + i)).toISOString()
    };
  });
  const companies = [
    { id: 'co-northstar', name: 'Northstar Labs', website: 'https://northstarlabs.example', description: 'Product engineering and cloud platform company.', hrContact: 'Meera Sinha', hrEmail: 'meera@northstar.example', hrPhone: '+91 80 4000 1200', status: 'Active' },
    { id: 'co-bluepeak', name: 'Bluepeak Analytics', website: 'https://bluepeak.example', description: 'Data products for growing businesses.', hrContact: 'Karan Shah', hrEmail: 'karan@bluepeak.example', hrPhone: '+91 22 4012 8830', status: 'Active' },
    { id: 'co-orbit', name: 'Orbit Systems', website: 'https://orbit.example', description: 'Enterprise software and managed infrastructure.', hrContact: 'Nidhi Rao', hrEmail: 'nidhi@orbit.example', hrPhone: '+91 40 4588 2210', status: 'Active' },
    { id: 'co-fieldnote', name: 'Fieldnote Digital', website: 'https://fieldnote.example', description: 'Digital consulting and customer experience.', hrContact: 'Armaan Das', hrEmail: 'armaan@fieldnote.example', hrPhone: '+91 33 4110 9920', status: 'Active' },
    { id: 'co-greenline', name: 'Greenline Mobility', website: 'https://greenline.example', description: 'Software-enabled mobility and logistics.', hrContact: 'Tanya Menon', hrEmail: 'tanya@greenline.example', hrPhone: '+91 44 4421 7100', status: 'Prospect' }
  ];
  const jobs = [
    { id: 'job-backend', companyId: 'co-northstar', title: 'Backend Developer', description: 'Build and maintain Node.js services and REST APIs. Required: Node.js, JavaScript, SQL, communication, and teamwork. Preferred: Docker and AWS. 0-2 years experience. Computer Science or Information Technology graduates. Minimum CGPA 7.0.', experience: '0–2 years', requiredTechnicalSkills: ['Node.js','JavaScript','SQL'], preferredTechnicalSkills: ['Docker','AWS'], requiredSoftSkills: ['Communication','Teamwork'], openings: 4, salary: '₹8–12 LPA', location: 'Bengaluru, Hybrid', eligibleDepartments: ['Computer Science','Information Technology'], minCgpa: 7.0, otherCriteria: '', deadline: '2027-01-20', status: 'Active' },
    { id: 'job-analyst', companyId: 'co-bluepeak', title: 'Data Analyst', description: 'Analyze product and customer data. Required: SQL, Python and dashboarding. Preferred: statistics and stakeholder communication.', experience: 'Entry level', requiredTechnicalSkills: ['SQL','Python','Power BI'], preferredTechnicalSkills: ['Tableau','Pandas'], requiredSoftSkills: ['Communication'], openings: 3, salary: '₹6–9 LPA', location: 'Pune, On-site', eligibleDepartments: ['Computer Science','Information Technology','Business Analytics'], minCgpa: null, otherCriteria: '', deadline: '2027-02-10', status: 'Active' },
    { id: 'job-cloud', companyId: 'co-orbit', title: 'Junior Cloud Engineer', description: 'Support cloud infrastructure, Linux systems, Docker workloads and CI/CD pipelines. AWS experience preferred.', experience: '0–1 years', requiredTechnicalSkills: ['Linux','Docker','CI/CD'], preferredTechnicalSkills: ['AWS'], requiredSoftSkills: ['Teamwork'], openings: 2, salary: '₹7–10 LPA', location: 'Hyderabad, Hybrid', eligibleDepartments: [], minCgpa: null, otherCriteria: '', deadline: '2027-02-28', status: 'Active' },
    { id: 'job-product', companyId: 'co-fieldnote', title: 'Product Analyst Intern', description: 'Support product discovery with SQL analysis, Excel, clear documentation, and cross-functional communication.', experience: 'Internship', requiredTechnicalSkills: ['SQL','Excel'], preferredTechnicalSkills: ['Tableau','Power BI'], requiredSoftSkills: ['Communication','Problem solving'], openings: 2, salary: '₹35,000 / month', location: 'Remote', eligibleDepartments: ['Business Analytics','Information Technology'], minCgpa: null, otherCriteria: '', deadline: '2027-01-15', status: 'Active' },
    { id: 'job-qa', companyId: 'co-greenline', title: 'QA Engineer', description: 'Write test cases, automate API checks, and work with developers to improve software quality. JavaScript and API testing required.', experience: 'Entry level', requiredTechnicalSkills: ['JavaScript','REST APIs'], preferredTechnicalSkills: ['SQL','CI/CD'], requiredSoftSkills: ['Attention to detail','Teamwork'], openings: 1, salary: '₹5–8 LPA', location: 'Chennai, On-site', eligibleDepartments: [], minCgpa: 6.5, otherCriteria: '', deadline: '2027-03-05', status: 'Closed' }
  ];
  return { students, companies, jobs, shortlists: [], matchingRuns: {} };
}
