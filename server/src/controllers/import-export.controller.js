import * as ieService from '../services/import-export.service.js';

export function importCards(req, res, next) {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    const result = ieService.importCards(
      Number(req.params.deckId),
      req.file.buffer,
      req.file.originalname,
      req.user.id
    );
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

export function exportJson(req, res, next) {
  try {
    const data = ieService.exportJson(Number(req.params.deckId));
    res.attachment(`deck-${req.params.deckId}.json`);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export function exportCsv(req, res, next) {
  try {
    const csv = ieService.exportCsv(Number(req.params.deckId));
    res.attachment(`deck-${req.params.deckId}.csv`);
    res.type('text/csv').send(csv);
  } catch (err) {
    next(err);
  }
}
