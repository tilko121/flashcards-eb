import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { requireRole } from '../middleware/roles.js';
import { importUpload, imageUpload } from '../middleware/upload.js';
import * as decks from '../controllers/decks.controller.js';
import * as cards from '../controllers/cards.controller.js';
import * as ie from '../controllers/import-export.controller.js';

export const decksRouter = Router();

// Decks
decksRouter.get('/',        authenticate, decks.listDecks);
decksRouter.get('/:id',     authenticate, decks.getDeck);
decksRouter.post('/',       authenticate, requireRole('moderator'), decks.createDeck);
decksRouter.put('/:id',     authenticate, requireRole('moderator'), decks.updateDeck);
decksRouter.delete('/:id',  authenticate, requireRole('moderator'), decks.deleteDeck);
decksRouter.post('/:id/clone',    authenticate, requireRole('moderator'), decks.cloneDeck);
decksRouter.patch('/:id/settings', authenticate, requireRole('moderator'), decks.updateDeckSettings);

// Cards (nested under deck)
decksRouter.get('/:deckId/cards',           authenticate, cards.listCards);
decksRouter.get('/:deckId/cards/:id',       authenticate, cards.getCard);
decksRouter.post('/:deckId/cards',          authenticate, requireRole('moderator'), cards.createCard);
decksRouter.put('/:deckId/cards/:id',       authenticate, requireRole('moderator'), cards.updateCard);
decksRouter.delete('/:deckId/cards/:id',    authenticate, requireRole('moderator'), cards.deleteCard);
decksRouter.post('/:deckId/cards/:id/image', authenticate, requireRole('moderator'), imageUpload, cards.uploadImage);

// Import / Export
decksRouter.post('/:deckId/import',        authenticate, requireRole('moderator'), importUpload, ie.importCards);
decksRouter.get('/:deckId/export/json',    authenticate, ie.exportJson);
decksRouter.get('/:deckId/export/csv',     authenticate, ie.exportCsv);
