import Groq from 'groq-sdk';
import { AppError } from '../utils/errors.js';

export function createGroqService(config) {
  const client = config.groqApiKey ? new Groq({ apiKey: config.groqApiKey, timeout: 45000, maxRetries: 1 }) : null;
  function errorFromGroq(error) {
    const status = error.status;
    const code = status === 401 ? 'GROQ_INVALID_KEY' : status === 404 ? 'GROQ_MODEL_UNAVAILABLE' : status === 429 ? 'GROQ_RATE_LIMIT' : 'GROQ_REQUEST_FAILED';
    const message = status === 401 ? 'Groq rejected the configured API key. Check server/.env.' : status === 404 ? `The configured Groq model (${config.groqModel}) is unavailable. Set GROQ_MODEL to a model enabled for your account.` : status === 429 ? 'Groq rate limit reached. Wait a moment and retry.' : 'Could not reach Groq. Check network access and retry.';
    return new AppError(status === 429 ? 429 : 502, code, message);
  }
  async function checkConnection() {
    if (!client) throw new AppError(503, 'GROQ_KEY_MISSING', 'GROQ_API_KEY is missing. Add it to server/.env before testing the Groq connection.');
    let models;
    try { models = await client.models.list(); }
    catch (error) { throw errorFromGroq(error); }
    const available = (models.data || []).some(model => model.id === config.groqModel);
    if (!available) throw new AppError(409, 'GROQ_MODEL_UNAVAILABLE', `The configured model (${config.groqModel}) is not available to this Groq account. Set GROQ_MODEL to one of the account's available models.`);
    return { connected: true, model: config.groqModel };
  }
  async function complete({ system, payload, schemaName }) {
    if (!client) throw new AppError(503, 'GROQ_KEY_MISSING', 'Groq is selected, but GROQ_API_KEY is missing. Add it to server/.env or explicitly switch to Mock mode.');
    let result;
    try {
      result = await client.chat.completions.create({
        model: config.groqModel, temperature: 0.1, max_completion_tokens: 3000,
        response_format: { type: 'json_object' },
        messages: [{ role: 'system', content: system }, { role: 'user', content: JSON.stringify(payload) }]
      });
    } catch (error) {
      const mapped = errorFromGroq(error);
      if (mapped.code === 'GROQ_RATE_LIMIT') mapped.message = 'Groq rate limit reached. Wait a moment and retry, or explicitly switch to Mock mode.';
      else if (mapped.code === 'GROQ_REQUEST_FAILED') mapped.message = 'Could not reach Groq. Check network access and retry, or explicitly switch to Mock mode.';
      throw mapped;
    }
    const content = result.choices?.[0]?.message?.content;
    if (!content) throw new AppError(502, 'GROQ_EMPTY_RESPONSE', 'Groq returned an empty response. Please retry.');
    try { return JSON.parse(content); }
    catch { throw new AppError(502, 'GROQ_INVALID_JSON', `Groq returned an invalid ${schemaName} response. Please retry.`); }
  }
  return { complete, checkConnection };
}
