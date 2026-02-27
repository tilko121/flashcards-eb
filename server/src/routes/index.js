import { Router } from 'express';
import { authRouter } from './auth.routes.js';
import { usersRouter } from './users.routes.js';
import { decksRouter } from './decks.routes.js';
import { progressRouter } from './progress.routes.js';

export const router = Router();

router.get('/health', (_req, res) => res.json({ status: 'ok', ts: new Date().toISOString() }));
router.use('/auth', authRouter);
router.use('/users', usersRouter);
router.use('/decks', decksRouter);
router.use('/progress', progressRouter);
