import { useState } from 'react';
import { Modal } from '../ui/Modal.jsx';
import './DeckForm.css';

export function DeckForm({ deck, onSave, onClose }) {
  const [title, setTitle] = useState(deck?.title ?? '');
  const [description, setDescription] = useState(deck?.description ?? '');
  const [tags, setTags] = useState((deck?.tags ?? []).join(', '));
  const [isPublic, setIsPublic] = useState(deck?.is_public ?? 1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim()) { setError('Title is required'); return; }
    setLoading(true);
    setError('');
    try {
      await onSave({
        title: title.trim(),
        description: description.trim(),
        tags: tags.split(',').map((t) => t.trim()).filter(Boolean),
        is_public: isPublic ? 1 : 0,
      });
      onClose();
    } catch (err) {
      setError(err.response?.data?.error ?? 'Save failed');
      setLoading(false);
    }
  }

  return (
    <Modal title={deck ? 'Edit Deck' : 'New Deck'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="form">
        {error && <div className="form-error">{error}</div>}
        <label className="form-label">
          Title *
          <input className="form-input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Biology 101" />
        </label>
        <label className="form-label">
          Description
          <textarea className="form-input" value={description} onChange={(e) => setDescription(e.target.value)} rows={3} placeholder="Optional description" />
        </label>
        <label className="form-label">
          Tags (comma-separated)
          <input className="form-input" value={tags} onChange={(e) => setTags(e.target.value)} placeholder="biology, chapter1" />
        </label>
        <label className="form-checkbox">
          <input type="checkbox" checked={isPublic === 1} onChange={(e) => setIsPublic(e.target.checked ? 1 : 0)} />
          Public deck (visible to all users)
        </label>
        <div className="form-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Saving…' : (deck ? 'Save Changes' : 'Create Deck')}
          </button>
        </div>
      </form>
    </Modal>
  );
}
