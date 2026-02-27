import * as progressService from '../services/progress.service.js';

export function getDue(req, res, next) {
  try {
    res.json(progressService.getDueCards(req.user.id));
  } catch (err) {
    next(err);
  }
}

export function getDueByDeck(req, res, next) {
  try {
    res.json(progressService.getDueCards(req.user.id, Number(req.params.deckId)));
  } catch (err) {
    next(err);
  }
}

export function submitReview(req, res, next) {
  try {
    const { cardId, quality } = req.body;
    if (cardId == null || quality == null) {
      return res.status(400).json({ error: 'cardId and quality are required' });
    }
    const result = progressService.submitReview(req.user.id, Number(cardId), Number(quality));
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export function getStats(req, res, next) {
  try {
    res.json(progressService.getStats(req.user.id));
  } catch (err) {
    next(err);
  }
}
