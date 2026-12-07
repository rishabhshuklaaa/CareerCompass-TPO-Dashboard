import { AppError } from '../utils/errors.js';
import { clearSession, createSession } from '../middleware/auth_middleware.js';

export function createAuthService(config) {
  return {
    login(req, res, email, password) {
      if (!config.email || !config.password) throw new AppError(503, 'DEMO_AUTH_NOT_CONFIGURED', 'Set DEMO_TPO_EMAIL and DEMO_TPO_PASSWORD in server/.env to enable demo login.');
      if (email.toLowerCase() !== config.email.toLowerCase() || password !== config.password) throw new AppError(401, 'INVALID_CREDENTIALS', 'Email or password is incorrect.');
      const user = { name: 'TPO Administrator', email: config.email, role: 'Placement Officer' };
      createSession(res, config.sessionSecret, user);
      return user;
    },
    logout(req, res) { clearSession(req, res); }
  };
}
