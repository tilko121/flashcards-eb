import { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useStudy } from '../hooks/useStudy.js';
import { FlashCard } from '../components/study/FlashCard.jsx';
import { RatingBar } from '../components/study/RatingBar.jsx';
import { Spinner } from '../components/ui/Spinner.jsx';
import './StudyPage.css';

export function StudyPage() {
  const { deckId } = useParams();
  const { phase, currentCard, queue, flipped, stats, sessionTotal, settings, error, startSession, flip, submitRating } = useStudy(deckId);

  // Start session on mount
  useEffect(() => { startSession(); }, []);

  // Keyboard shortcuts
  useEffect(() => {
    function handleKey(e) {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (phase === 'reviewing' && (e.code === 'Space' || e.code === 'Enter')) {
        e.preventDefault();
        flip();
      }
      if (phase === 'answered') {
        if (e.code === 'Digit1') submitRating(1); // Again
        if (e.code === 'Digit2') submitRating(3); // Hard
        if (e.code === 'Digit3') { e.preventDefault(); submitRating(4); } // Good
        if (e.code === 'Digit4') submitRating(5); // Easy
        if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); submitRating(4); } // Good
      }
    }
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [phase, flip, submitRating]);

  if (phase === 'idle') return (
    <div className="study-center">
      <button className="btn btn-primary" onClick={startSession}>Start Session</button>
    </div>
  );

  if (phase === 'loading') return (
    <div className="study-center"><Spinner size="lg" /></div>
  );

  if (phase === 'done') {
    const noDue = sessionTotal === 0;
    return (
      <div className="study-center">
        <div className="summary-card">
          <div className="summary-icon">{noDue ? '✅' : '🎉'}</div>
          <h2>{noDue ? 'All caught up!' : 'Session Complete!'}</h2>
          <p className="summary-sub">
            {noDue
              ? 'No cards are due right now. Come back later.'
              : `You reviewed ${stats.total} card${stats.total !== 1 ? 's' : ''}.`}
          </p>
          {!noDue && (
            <div className="summary-stats">
              <div className="summary-stat">
                <div className="s-num s-correct">{stats.correct}</div>
                <div className="s-label">Remembered</div>
              </div>
              <div className="summary-stat">
                <div className="s-num s-wrong">{stats.wrong}</div>
                <div className="s-label">Again</div>
              </div>
            </div>
          )}
          <div className="summary-actions">
            <button className="btn btn-primary" onClick={startSession}>Study Again</button>
            <Link to={`/decks/${deckId}`} className="btn btn-ghost">Back to Deck</Link>
          </div>
        </div>
      </div>
    );
  }

  // remaining = current card + queue
  const remaining = queue.length + 1;
  const reviewed = stats.total;
  const progressPct = sessionTotal > 0
    ? (reviewed / (reviewed + remaining)) * 100
    : 0;

  return (
    <div className="study-page">
      <div className="study-header">
        <Link to={`/decks/${deckId}`} className="back-link">← Back</Link>
        <div className="progress-indicator">
          {remaining} remaining · {reviewed} done
        </div>
      </div>

      <div className="progress-bar-track">
        <div className="progress-bar-fill" style={{ width: `${progressPct}%` }} />
      </div>

      {error && <div className="study-error">{error}</div>}

      <div className="study-main">
        <FlashCard
          front={currentCard?.front ?? ''}
          back={currentCard?.back ?? ''}
          hint={currentCard?.hint}
          imageUrl={currentCard?.image_url}
          isFlipped={flipped}
          onFlip={flip}
        />

        <div className="study-controls">
          {!flipped ? (
            <button className="btn btn-primary btn-lg" onClick={flip}>
              Show Answer <span className="shortcut-hint">Space</span>
            </button>
          ) : (
            <RatingBar onRate={submitRating} card={currentCard} settings={settings} />
          )}
        </div>
      </div>
    </div>
  );
}
