import mongoose from 'mongoose';

const { Schema, model, models } = mongoose;
const profileSchema = new Schema({
  id: { type: String, required: true, unique: true, index: true },
  recordSource: { type: String, enum: ['demo', 'career-compass'], default: 'demo', index: true },
  name: { type: String, required: true, trim: true }, rollNumber: { type: String, default: '' }, email: { type: String, default: '', lowercase: true, trim: true },
  department: { type: String, default: '' }, academicYear: { type: String, default: '' }, cgpa: { type: Number, min: 0, max: 10, default: null },
  careerMapping: { type: Schema.Types.Mixed, default: {} }, technicalSkills: { type: [String], default: [] }, softSkills: { type: [String], default: [] },
  projects: { type: [Schema.Types.Mixed], default: [] }, internships: { type: [Schema.Types.Mixed], default: [] }, experience: { type: [Schema.Types.Mixed], default: [] },
  readinessScore: { type: Number, min: 0, max: 100, default: null }, resumeStatus: { type: String, default: 'Not provided' }, assessments: { type: Schema.Types.Mixed, default: {} },
  skillGaps: { type: [String], default: [] }, recommendations: { type: [String], default: [] }, placementStatus: { type: String, default: 'Not recorded' },
  createdAt: { type: Date, default: Date.now }
}, { timestamps: true, strict: false, minimize: false });

const companySchema = new Schema({
  id: { type: String, required: true, unique: true, index: true }, recordSource: { type: String, enum: ['demo', 'user'], default: 'user' },
  name: { type: String, required: true, trim: true }, website: { type: String, default: '' }, description: { type: String, default: '' },
  hrContact: { type: String, default: '' }, hrEmail: { type: String, default: '' }, hrPhone: { type: String, default: '' }, status: { type: String, enum: ['Active', 'Prospect', 'Inactive'], default: 'Active' }
}, { timestamps: true, minimize: false });

const jobSchema = new Schema({
  id: { type: String, required: true, unique: true, index: true }, recordSource: { type: String, enum: ['demo', 'user'], default: 'user' },
  companyId: { type: String, required: true, index: true }, title: { type: String, required: true, trim: true }, description: { type: String, default: '' },
  experience: { type: String, default: '' }, requiredTechnicalSkills: { type: [String], default: [] }, preferredTechnicalSkills: { type: [String], default: [] }, requiredSoftSkills: { type: [String], default: [] },
  openings: { type: Number, min: 1, default: 1 }, salary: { type: String, default: '' }, location: { type: String, default: '' }, eligibleDepartments: { type: [String], default: [] },
  minCgpa: { type: Number, min: 0, max: 10, default: null }, otherCriteria: { type: String, default: '' }, deadline: { type: String, default: '' }, status: { type: String, enum: ['Active', 'Closed'], default: 'Active' }
}, { timestamps: true, minimize: false });
jobSchema.index({ companyId: 1, status: 1 });

const matchingRunSchema = new Schema({
  id: { type: String, required: true, unique: true }, jobId: { type: String, required: true, unique: true, index: true }, jobTitle: { type: String, required: true }, companyName: { type: String, default: '' },
  provider: { type: String, required: true }, mode: { type: String, enum: ['groq', 'mock'], required: true }, model: { type: String, default: null },
  status: { type: String, enum: ['processing', 'partial', 'complete', 'failed'], required: true }, startedAt: { type: Date, default: Date.now }, completedAt: { type: Date, default: null },
  progress: { type: Number, min: 0, max: 100, default: 0 }, total: { type: Number, default: 0 }, processed: { type: Number, default: 0 }, results: { type: Schema.Types.Mixed, default: {} }, failedIds: { type: [String], default: [] }, errors: { type: [Schema.Types.Mixed], default: [] }, counts: { type: Schema.Types.Mixed, default: {} }
}, { timestamps: true, minimize: false });

const shortlistSchema = new Schema({
  id: { type: String, required: true, unique: true }, jobId: { type: String, required: true }, studentId: { type: String, required: true }, createdAt: { type: Date, default: Date.now }
}, { timestamps: true });
shortlistSchema.index({ jobId: 1, studentId: 1 }, { unique: true });

export const Student = models.Student || model('Student', profileSchema);
export const Company = models.Company || model('Company', companySchema);
export const Job = models.Job || model('Job', jobSchema);
export const MatchingRun = models.MatchingRun || model('MatchingRun', matchingRunSchema);
export const Shortlist = models.Shortlist || model('Shortlist', shortlistSchema);
