import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { AppError } from '../utils/errors.js';

const sessions = new Map();
const cookieName = 'tpo_session';
const digest = (value, secret) => createHmac('sha256', secret).update(value).digest('hex');

export function createSession(res, secret, user) {
  const token = randomBytes(32).toString('hex');
  const signature = digest(token, secret);
  sessions.set(token, { user, expiresAt: Date.now() + 8 * 60 * 60 * 1000 });
  res.cookie(cookieName, `${token}.${signature}`, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', maxAge: 8 * 60 * 60 * 1000, path: '/' });
}

export function clearSession(req, res) {
  const [token] = (req.cookies?.[cookieName] || '').split('.');
  if (token) sessions.delete(token);
  res.clearCookie(cookieName, { httpOnly: true, sameSite: 'lax', path: '/' });
}

export function authMiddleware(secret) {
  return (req, _res, next) => {
    const [token, signature] = (req.cookies?.[cookieName] || '').split('.');
    if (!token || !signature) return next(new AppError(401, 'UNAUTHORIZED', 'Please sign in to continue.'));
    const expected = digest(token, secret);
    if (signature.length !== expected.length || !timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) return next(new AppError(401, 'UNAUTHORIZED', 'Your session is invalid. Please sign in again.'));
    const session = sessions.get(token);
    if (!session || session.expiresAt < Date.now()) { sessions.delete(token); return next(new AppError(401, 'SESSION_EXPIRED', 'Your session expired. Please sign in again.')); }
    req.user = session.user;
    next();
  };
}
