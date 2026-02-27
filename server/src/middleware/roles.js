import { AppError } from '../utils/errors.js';

const ROLE_LEVELS = { user: 1, moderator: 2, admin: 3 };

/**
 * Allows the listed roles AND any role with a higher level (i.e. admin always passes).
 * Usage: requireRole('moderator') → allows moderator + admin
 *        requireRole('admin')     → admin only
 */
export function requireRole(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) return next(new AppError('Unauthenticated', 401));

    const userLevel = ROLE_LEVELS[req.user.role] ?? 0;
    const minRequired = Math.min(...allowedRoles.map((r) => ROLE_LEVELS[r] ?? 99));

    if (userLevel < minRequired) {
      return next(new AppError('Insufficient permissions', 403));
    }
    next();
  };
}
