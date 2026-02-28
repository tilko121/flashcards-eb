import { useState } from 'react';
import { Modal } from '../ui/Modal.jsx';
import './DeckSettingsModal.css';

const DEFAULTS = {
  again_days: 1,  again_unit: 'days',
  hard_days:  '',  hard_unit:  'days',
  good_days:  '',  good_unit:  'days',
  easy_days:  '',  easy_unit:  'days',
  max_interval_days: 365,
};

function toForm(deck) {
  return {
    again_days: deck.again_days ?? 1,
    again_unit: deck.again_unit ?? 'days',
    hard_days:  deck.hard_days  != null ? deck.hard_days : '',
    hard_unit:  deck.hard_unit  ?? 'days',
    good_days:  deck.good_days  != null ? deck.good_days : '',
    good_unit:  deck.good_unit  ?? 'days',
    easy_days:  deck.easy_days  != null ? deck.easy_days : '',
    easy_unit:  deck.easy_unit  ?? 'days',
    max_interval_days: deck.max_interval_days ?? 365,
  };
}

function toPayload(form) {
  return {
    again_days:        parseInt(form.again_days, 10) || 1,
    again_unit:        form.again_unit,
    hard_days:         form.hard_days !== '' ? parseInt(form.hard_days, 10) : null,
    hard_unit:         form.hard_unit,
    good_days:         form.good_days !== '' ? parseInt(form.good_days, 10) : null,
    good_unit:         form.good_unit,
    easy_days:         form.easy_days !== '' ? parseInt(form.easy_days, 10) : null,
    easy_unit:         form.easy_unit,
    max_interval_days: parseInt(form.max_interval_days, 10) || 365,
  };
}

const BUTTONS = [
  { key: 'again', label: 'Again', color: '#ef4444', required: true,  hint: 'Failed cards always return after this interval.' },
  { key: 'hard',  label: 'Hard',  color: '#f59e0b', required: false, hint: 'Empty = SM-2 decides automatically.' },
  { key: 'good',  label: 'Good',  color: '#22c55e', required: false, hint: 'Empty = SM-2 decides automatically.' },
  { key: 'easy',  label: 'Easy',  color: '#10b981', required: false, hint: 'Empty = SM-2 decides automatically.' },
];

function UnitSelect({ value, onChange }) {
  return (
    <select className="settings-unit-select" value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="minutes">min</option>
      <option value="hours">hr</option>
      <option value="days">days</option>
    </select>
  );
}

export function DeckSettingsModal({ deck, onSave, onClose }) {
  const [form, setForm]   = useState(() => toForm(deck));
  const [saving, setSaving] = useState(false);
  const [error, setError]   = useState('');

  function setField(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await onSave(toPayload(form));
      onClose();
    } catch (err) {
      setError(err?.response?.data?.error ?? 'Failed to save settings.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal title="Study Settings" onClose={onClose}>
      <form onSubmit={handleSubmit} className="form">
        <p className="settings-desc">
          Set a fixed interval per rating button. Leave <strong>Hard / Good / Easy</strong> empty
          to let SM-2 choose automatically.
        </p>

        {error && <div className="form-error">{error}</div>}

        <div className="settings-grid">
          {BUTTONS.map(({ key, label, color, required, hint }) => (
            <div key={key} className="settings-row">
              <div className="settings-btn-preview" style={{ borderColor: color, color }}>
                {label}
              </div>
              <div className="settings-field">
                <div className="settings-input-row">
                  <input
                    type="number"
                    min="1"
                    className="form-input settings-num"
                    placeholder={required ? undefined : 'auto'}
                    required={required}
                    value={form[`${key}_days`]}
                    onChange={(e) => setField(`${key}_days`, e.target.value)}
                  />
                  <UnitSelect
                    value={form[`${key}_unit`]}
                    onChange={(v) => setField(`${key}_unit`, v)}
                  />
                </div>
                <p className="settings-hint">{hint}</p>
              </div>
            </div>
          ))}

          <div className="settings-divider" />

          <div className="settings-row">
            <div className="settings-btn-preview" style={{ borderColor: 'var(--text2)', color: 'var(--text2)' }}>
              Max
            </div>
            <div className="settings-field">
              <div className="settings-input-row">
                <input
                  type="number"
                  min="1"
                  required
                  className="form-input settings-num"
                  value={form.max_interval_days}
                  onChange={(e) => setField('max_interval_days', e.target.value)}
                />
                <span className="settings-unit-label">days</span>
              </div>
              <p className="settings-hint">SM-2 intervals are capped at this many days.</p>
            </div>
          </div>
        </div>

        <div className="form-actions">
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setForm(toForm(DEFAULTS))}>
            Reset to defaults
          </button>
          <div style={{ flex: 1 }} />
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving…' : 'Save'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
