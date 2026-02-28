import * as deckService from '../services/deck.service.js';

export function listDecks(req, res, next) {
  try {
    const page  = Math.max(1, parseInt(req.query.page  ?? '1',  10));
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit ?? '20', 10)));
    const q     = (req.query.q ?? '').trim();
    res.json(deckService.listDecks({ page, limit, q }));
  } catch (err) {
    next(err);
  }
}

export function getDeck(req, res, next) {
  try {
    res.json(deckService.getDeck(Number(req.params.id)));
  } catch (err) {
    next(err);
  }
}

export function createDeck(req, res, next) {
  try {
    const { title, description, tags, is_public } = req.body;
    if (!title) return res.status(400).json({ error: 'title is required' });
    const deck = deckService.createDeck({ title, description, tags, is_public, userId: req.user.id });
    res.status(201).json(deck);
  } catch (err) {
    next(err);
  }
}

export function updateDeck(req, res, next) {
  try {
    const { title, description, tags, is_public } = req.body;
    res.json(deckService.updateDeck(Number(req.params.id), { title, description, tags, is_public }));
  } catch (err) {
    next(err);
  }
}

export function deleteDeck(req, res, next) {
  try {
    deckService.deleteDeck(Number(req.params.id));
    res.status(204).end();
  } catch (err) {
    next(err);
  }
}

export function updateDeckSettings(req, res, next) {
  try {
    const { again_days, again_unit, hard_days, hard_unit, good_days, good_unit, easy_days, easy_unit, max_interval_days } = req.body;
    res.json(deckService.updateDeckSettings(Number(req.params.id), {
      again_days, again_unit, hard_days, hard_unit, good_days, good_unit, easy_days, easy_unit, max_interval_days,
    }));
  } catch (err) {
    next(err);
  }
}

export function cloneDeck(req, res, next) {
  try {
    const deck = deckService.cloneDeck(Number(req.params.id), req.user.id);
    res.status(201).json(deck);
  } catch (err) {
    next(err);
  }
}
