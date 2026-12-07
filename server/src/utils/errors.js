export class AppError extends Error {
  constructor(status, code, message) { super(message); this.status = status; this.code = code; }
}

export function errorHandler(error, _req, res, _next) {
  const validationError = error?.name === 'ZodError';
  const status = error.status || (validationError ? 400 : 500);
  if (status >= 500) console.error(`[api] ${error.code || 'INTERNAL_ERROR'}: ${error.message}`);
  const message = validationError ? error.issues.map(issue => `${issue.path.join('.') || 'request'}: ${issue.message}`).join('; ') : error.message;
  res.status(status).json({ error: { code: validationError ? 'VALIDATION_ERROR' : error.code || 'INTERNAL_ERROR', message: status >= 500 && !error.status ? 'Something went wrong. Please try again.' : message } });
}
