import { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useStudy } from '../hooks/useStudy.js';
import { FlashCard } from '../components/study/FlashCard.jsx';
import { RatingBar } from '../components/study/RatingBar.jsx';
import { Spinner } from '../components/ui/Spinner.jsx';
import './StudyPage.css';

export function StudyPage() {
  const { deckId } = useParams();
  const { phase, currentCard, cards, index, flipped, stats, error, startSession, flip, submitRating } = useStudy(deckId);

  useEffect(() => { startSession(); }, []);

  if (phase === 'idle') return (
    <div className="study-center">
      <button className="btn btn-primary" onClick={startSession}>Start Session</button>
    </div>
  );

  if (phase === 'loading') return (
    <div className="study-center"><Spinner size="lg" /></div>
  );

  if (phase === 'done') return (
    <div className="study-center">
      <div className="summary-card">
        <div className="summary-icon">🎉</div>
        <h2>Session Complete!</h2>
        <p className="summary-sub">You reviewed {stats.total} card{stats.total !== 1 ? 's' : ''}.</p>
        <div className="summary-stats">
          <div className="summary-stat">
            <div className="s-num s-correct">{stats.correct}</div>
            <div className="s-label">Correct (≥3)</div>
          </div>
          <div className="summary-stat">
            <div className="s-num s-wrong">{stats.total - stats.correct}</div>
            <div className="s-label">Needs Review</div>
          </div>
        </div>
        <div className="summary-actions">
          <button className="btn btn-primary" onClick={startSession}>Study Again</button>
          <Link to={`/decks/${deckId}`} className="btn btn-ghost">Back to Deck</Link>
        </div>
      </div>
    </div>
  );

  return (
    <div className="study-page">
      <div className="study-header">
        <Link to={`/decks/${deckId}`} className="back-link">← Back to Deck</Link>
        <div className="progress-indicator">
          {index + 1} / {cards.length}
        </div>
      </div>

      <div className="progress-bar-track">
        <div className="progress-bar-fill" style={{ width: `${((index) / cards.length) * 100}%` }} />
      </div>

      {error && <div className="study-error">{error}</div>}

      <div className="study-main">
        <FlashCard
          front={currentCard?.front ?? ''}
          back={currentCard?.back ?? ''}
          hint={currentCard?.hint}
          imageUrl={currentCard?.image_url}
          isFlipped={flipped}
        />

        <div className="study-controls">
          {!flipped ? (
            <button className="btn btn-primary btn-lg" onClick={flip}>
              Show Answer
            </button>
          ) : (
            <RatingBar onRate={submitRating} />
          )}
        </div>
      </div>
    </div>
  );
}
