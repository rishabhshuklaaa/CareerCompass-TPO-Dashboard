import dotenv from 'dotenv';
dotenv.config();

const aiMode = process.env.AI_MODE || 'groq';
if (!['groq', 'mock'].includes(aiMode)) throw new Error('AI_MODE must be groq or mock');

export const config = {
  port: Number(process.env.PORT || 5000),
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  aiMode,
  groqApiKey: process.env.GROQ_API_KEY || '',
  groqModel: process.env.GROQ_MODEL || 'openai/gpt-oss-120b',
  email: process.env.DEMO_TPO_EMAIL || '',
  password: process.env.DEMO_TPO_PASSWORD || '',
  sessionSecret: process.env.SESSION_SECRET || 'local-demo-session-secret-change-me',
  dataFile: process.env.DATA_FILE || './data/demo-store.json',
  matchBatchSize: Math.min(12, Math.max(1, Number(process.env.MATCH_BATCH_SIZE || 8))),
  matchConcurrency: Math.min(4, Math.max(1, Number(process.env.MATCH_CONCURRENCY || 2)))
};

if (config.aiMode === 'groq' && !config.groqApiKey) {
  console.warn('AI_MODE=groq but GROQ_API_KEY is not configured. AI endpoints will return a setup error; other features remain available.');
}
