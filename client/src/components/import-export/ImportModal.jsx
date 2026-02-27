import { useState, useRef } from 'react';
import { Modal } from '../ui/Modal.jsx';
import { decksApi } from '../../api/decks.api.js';
import '../decks/DeckForm.css';

export function ImportModal({ deckId, onSuccess, onClose }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef();

  async function handleSubmit(e) {
    e.preventDefault();
    if (!file) { setError('Please select a file'); return; }
    setLoading(true);
    setError('');
    try {
      const formData = new FormData();
      formData.append('file', file);
      const result = await decksApi.importCards(deckId, formData);
      onSuccess(result.imported);
    } catch (err) {
      setError(err.response?.data?.error ?? 'Import failed');
      setLoading(false);
    }
  }

  return (
    <Modal title="Import Cards" onClose={onClose}>
      <form onSubmit={handleSubmit} className="form">
        {error && <div className="form-error">{error}</div>}

        <div className="import-format-info">
          <p><strong>JSON format:</strong></p>
          <pre className="code-preview">{'{"cards": [{"front": "Q?", "back": "A", "hint": ""}]}'}</pre>
          <p style={{marginTop:'0.75rem'}}><strong>CSV format</strong> (first row = headers):</p>
          <pre className="code-preview">{'front,back,hint\n"Question?","Answer",""'}</pre>
        </div>

        <label className="form-label">
          Select file (.json or .csv)
          <input
            ref={inputRef}
            type="file"
            accept=".json,.csv"
            className="form-input"
            onChange={(e) => setFile(e.target.files[0] ?? null)}
          />
        </label>

        {file && <p style={{fontSize:'0.8rem',color:'var(--text2)'}}>Selected: {file.name}</p>}

        <div className="form-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={loading || !file}>
            {loading ? 'Importing…' : 'Import'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
