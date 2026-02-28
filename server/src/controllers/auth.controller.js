import * as authService from '../services/auth.service.js';

export function register(req, res, next) {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password) {
      return res.status(400).json({ error: 'username, email, and password are required' });
    }
    if (password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters' });
    }
    authService.register(username, email, password);
    const result = authService.login(email, password);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

export function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'email and password are required' });
    }
    const result = authService.login(email, password);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export function refreshToken(req, res, next) {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(400).json({ error: 'refreshToken is required' });
    }
    const result = authService.refresh(refreshToken);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export function logout(req, res, next) {
  try {
    const { refreshToken } = req.body;
    authService.logout(refreshToken);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
}

export function me(req, res, next) {
  try {
    const user = authService.getById(req.user.id);
    res.json(user);
  } catch (err) {
    next(err);
  }
}

export function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'currentPassword and newPassword are required' });
    }
    if (newPassword.length < 8) {
      return res.status(400).json({ error: 'New password must be at least 8 characters' });
    }
    authService.changeOwnPassword(req.user.id, currentPassword, newPassword);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
}
