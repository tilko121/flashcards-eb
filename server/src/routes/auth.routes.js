import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { authenticate } from '../middleware/auth.js';
import * as ctrl from '../controllers/auth.controller.js';

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 10,
  message: { error: 'Too many login attempts. Try again in 15 minutes.' },
  standardHeaders: 'draft-7',
  legacyHeaders: false,
});

export const authRouter = Router();

authRouter.post('/login',      loginLimiter, ctrl.login);
authRouter.post('/refresh',    ctrl.refreshToken);
authRouter.post('/logout',     ctrl.logout);
authRouter.get('/me',          authenticate, ctrl.me);
authRouter.patch('/password',  authenticate, ctrl.changePassword);
