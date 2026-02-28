import * as authService from '../services/auth.service.js';
import { AppError } from '../utils/errors.js';

const VALID_ROLES = ['admin', 'moderator', 'user'];

export function createUser(req, res, next) {
  try {
    const { username, email, password, role = 'user' } = req.body;
    if (!username || !email || !password) {
      return next(new AppError('username, email, and password are required', 400));
    }
    if (password.length < 8) {
      return next(new AppError('Password must be at least 8 characters', 400));
    }
    if (!VALID_ROLES.includes(role)) {
      return next(new AppError(`Role must be one of: ${VALID_ROLES.join(', ')}`, 400));
    }
    const user = authService.register(username, email, password);
    if (role !== 'user') {
      return res.status(201).json(authService.updateRole(user.id, role));
    }
    const { password_hash: _, ...safe } = user;
    res.status(201).json(safe);
  } catch (err) {
    next(err);
  }
}

export function listUsers(req, res, next) {
  try {
    res.json(authService.listUsers());
  } catch (err) {
    next(err);
  }
}

export function getUser(req, res, next) {
  try {
    res.json(authService.getById(Number(req.params.id)));
  } catch (err) {
    next(err);
  }
}

export function updateRole(req, res, next) {
  try {
    const { role } = req.body;
    if (!VALID_ROLES.includes(role)) {
      return next(new AppError(`Role must be one of: ${VALID_ROLES.join(', ')}`, 400));
    }
    const targetId = Number(req.params.id);
    if (targetId === req.user.id) {
      return next(new AppError('Cannot change your own role', 400));
    }
    res.json(authService.updateRole(targetId, role));
  } catch (err) {
    next(err);
  }
}

export function resetUserPassword(req, res, next) {
  try {
    const { password } = req.body;
    if (!password) {
      return next(new AppError('password is required', 400));
    }
    if (password.length < 8) {
      return next(new AppError('Password must be at least 8 characters', 400));
    }
    authService.resetPassword(Number(req.params.id), password);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
}

export function deleteUser(req, res, next) {
  try {
    const targetId = Number(req.params.id);
    if (targetId === req.user.id) {
      return next(new AppError('Cannot delete your own account', 400));
    }
    authService.deleteUser(targetId);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
}
