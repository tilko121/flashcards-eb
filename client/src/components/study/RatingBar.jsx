import './RatingBar.css';

// Map our 4 Anki-style buttons to SM-2 quality values
const RATINGS = [
  { q: 1, label: 'Again', color: '#ef4444', key: '1' },
  { q: 3, label: 'Hard',  color: '#f59e0b', key: '2' },
  { q: 4, label: 'Good',  color: '#22c55e', key: '3' },
  { q: 5, label: 'Easy',  color: '#10b981', key: '4' },
];

function toDays(value, unit) {
  if (unit === 'minutes') return value / (60 * 24);
  if (unit === 'hours')   return value / 24;
  return value;
}

function sm2Interval(card) {
  const reps = card.repetitions   ?? 0;
  const ef   = card.ease_factor   ?? 2.5;
  const iv   = card.interval_days ?? 1;
  if (reps === 0) return 1;
  if (reps === 1) return 6;
  return Math.round(iv * ef);
}

// Format a fractional-day value into a human label
function fmt(days) {
  const totalMins = days * 24 * 60;
  if (totalMins < 1)    return '< 1 min';
  if (totalMins < 60)   return `${Math.round(totalMins)} min`;
  if (totalMins < 1440) return `${Math.round(totalMins / 60)} hr`;
  const d = Math.round(days);
  if (d < 30)  return `${d} day${d !== 1 ? 's' : ''}`;
  if (d < 365) return `${Math.round(d / 30)} mo`;
  return `${Math.round(d / 365)} yr`;
}

function getIntervalLabel(card, quality, settings = {}) {
  const {
    again_days = 1,   again_unit = 'days',
    hard_days  = null, hard_unit  = 'days',
    good_days  = null, good_unit  = 'days',
    easy_days  = null, easy_unit  = 'days',
    max_interval_days = 365,
  } = settings;

  if (!card || quality < 3) {
    return fmt(toDays(again_days, again_unit));
  }

  let days;
  if      (quality === 3 && hard_days != null) days = toDays(hard_days, hard_unit);
  else if (quality === 4 && good_days != null) days = toDays(good_days, good_unit);
  else if (quality === 5 && easy_days != null) days = toDays(easy_days, easy_unit);
  else                                         days = sm2Interval(card);

  return fmt(Math.min(days, max_interval_days));
}

export function RatingBar({ onRate, card, settings }) {
  return (
    <div className="rating-bar">
      <div className="rating-buttons">
        {RATINGS.map(({ q, label, color, key }) => (
          <button
            key={q}
            className="rating-btn"
            style={{ '--btn-color': color }}
            onClick={() => onRate(q)}
          >
            <span className="rating-label">{label}</span>
            <span className="rating-interval">{getIntervalLabel(card, q, settings)}</span>
            <span className="rating-key">{key}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
