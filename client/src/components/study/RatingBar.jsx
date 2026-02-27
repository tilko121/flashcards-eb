import './RatingBar.css';

const RATINGS = [
  { q: 0, label: 'Blackout', desc: 'Complete blank', color: '#ef4444' },
  { q: 1, label: 'Wrong', desc: 'Wrong, familiar', color: '#f97316' },
  { q: 2, label: 'Wrong', desc: 'Hint recalled', color: '#f59e0b' },
  { q: 3, label: 'Hard', desc: 'Correct, hard', color: '#84cc16' },
  { q: 4, label: 'Good', desc: 'Correct, easy', color: '#22c55e' },
  { q: 5, label: 'Easy', desc: 'Perfect recall', color: '#10b981' },
];

export function RatingBar({ onRate }) {
  return (
    <div className="rating-bar">
      <p className="rating-prompt">How well did you recall this?</p>
      <div className="rating-buttons">
        {RATINGS.map(({ q, label, desc, color }) => (
          <button
            key={q}
            className="rating-btn"
            style={{ '--btn-color': color }}
            onClick={() => onRate(q)}
            title={desc}
          >
            <span className="rating-num">{q}</span>
            <span className="rating-label">{label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
