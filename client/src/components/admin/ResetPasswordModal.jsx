import { useState } from 'react';
import { Modal } from '../ui/Modal.jsx';
import { usersApi } from '../../api/users.api.js';
import '../decks/DeckForm.css';

export function ResetPasswordModal({ user, onClose }) {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await usersApi.resetPassword(user.id, password);
      setDone(true);
    } catch (err) {
      setError(err.response?.data?.error ?? 'Failed to reset password');
      setLoading(false);
    }
  }

  return (
    <Modal title={`Reset Password — ${user.username}`} onClose={onClose}>
      {done ? (
        <div className="form">
          <p style={{ color: 'var(--success)', fontWeight: 600 }}>Password reset successfully.</p>
          <div className="form-actions">
            <button className="btn btn-primary" onClick={onClose}>Close</button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="form">
          {error && <div className="form-error">{error}</div>}

          <label className="form-label">
            New Password (min. 8 characters)
            <input
              className="form-input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="new-password"
              autoFocus
            />
          </label>

          <label className="form-label">
            Confirm Password
            <input
              className="form-input"
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="••••••••"
              autoComplete="new-password"
            />
          </label>

          <div className="form-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving…' : 'Reset Password'}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}
