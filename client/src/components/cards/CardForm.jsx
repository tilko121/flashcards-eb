import { useState } from 'react';
import { Modal } from '../ui/Modal.jsx';
import '../decks/DeckForm.css';

export function CardForm({ card, onSave, onClose }) {
  const [front, setFront] = useState(card?.front ?? '');
  const [back, setBack] = useState(card?.back ?? '');
  const [hint, setHint] = useState(card?.hint ?? '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    if (!front.trim() || !back.trim()) { setError('Front and back are required'); return; }
    setLoading(true);
    setError('');
    try {
      await onSave({ front: front.trim(), back: back.trim(), hint: hint.trim() });
      onClose();
    } catch (err) {
      setError(err.response?.data?.error ?? 'Save failed');
      setLoading(false);
    }
  }

  return (
    <Modal title={card ? 'Edit Card' : 'New Card'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="form">
        {error && <div className="form-error">{error}</div>}
        <label className="form-label">
          Front (Question) * — markdown supported
          <textarea className="form-input" value={front} onChange={(e) => setFront(e.target.value)} rows={4} placeholder="What is..." />
        </label>
        <label className="form-label">
          Back (Answer) * — markdown supported
          <textarea className="form-input" value={back} onChange={(e) => setBack(e.target.value)} rows={4} placeholder="The answer is..." />
        </label>
        <label className="form-label">
          Hint (optional)
          <input className="form-input" value={hint} onChange={(e) => setHint(e.target.value)} placeholder="Think about..." />
        </label>
        <div className="form-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Saving…' : (card ? 'Save Changes' : 'Add Card')}
          </button>
        </div>
      </form>
    </Modal>
  );
}
