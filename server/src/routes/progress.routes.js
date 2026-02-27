import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import * as ctrl from '../controllers/progress.controller.js';

export const progressRouter = Router();

progressRouter.use(authenticate);

progressRouter.get('/',                  ctrl.getDue);
progressRouter.get('/stats',             ctrl.getStats);
progressRouter.get('/decks/:deckId',     ctrl.getDueByDeck);
progressRouter.post('/review',           ctrl.submitReview);
