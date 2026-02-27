import path from 'path';
import * as cardService from '../services/card.service.js';
import { env } from '../config/env.js';

export function listCards(req, res, next) {
  try {
    const page  = Math.max(1, parseInt(req.query.page  ?? '1',  10));
    const limit = Math.min(200, Math.max(1, parseInt(req.query.limit ?? '50', 10)));
    res.json(cardService.listCards(Number(req.params.deckId), { page, limit }));
  } catch (err) {
    next(err);
  }
}

export function getCard(req, res, next) {
  try {
    res.json(cardService.getCard(Number(req.params.deckId), Number(req.params.id)));
  } catch (err) {
    next(err);
  }
}

export function createCard(req, res, next) {
  try {
    const { front, back, hint, tags } = req.body;
    if (!front || !back) return res.status(400).json({ error: 'front and back are required' });
    const card = cardService.createCard({
      deckId: Number(req.params.deckId),
      front, back, hint, tags,
      userId: req.user.id,
    });
    res.status(201).json(card);
  } catch (err) {
    next(err);
  }
}

export function updateCard(req, res, next) {
  try {
    const { front, back, hint, tags } = req.body;
    res.json(cardService.updateCard(
      Number(req.params.deckId),
      Number(req.params.id),
      { front, back, hint, tags }
    ));
  } catch (err) {
    next(err);
  }
}

export function uploadImage(req, res, next) {
  try {
    if (!req.file) return res.status(400).json({ error: 'No image file provided' });
    const imageUrl = `/${env.uploadsDir}/${req.file.filename}`;
    const card = cardService.setImageUrl(
      Number(req.params.deckId),
      Number(req.params.id),
      imageUrl
    );
    res.json(card);
  } catch (err) {
    next(err);
  }
}

export function deleteCard(req, res, next) {
  try {
    cardService.deleteCard(Number(req.params.deckId), Number(req.params.id));
    res.status(204).end();
  } catch (err) {
    next(err);
  }
}
