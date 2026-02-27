import { useState, useEffect } from 'react';
import { progressApi } from '../api/progress.api.js';
import { Spinner } from '../components/ui/Spinner.jsx';
import './ProgressPage.css';

export function ProgressPage() {
  const [stats, setStats] = useState(null);
  const [due, setDue] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([progressApi.getStats(), progressApi.getDue()])
      .then(([s, d]) => { setStats(s); setDue(d); })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page-loading"><Spinner size="lg" /></div>;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Progress</h1>
          <p className="page-sub">Your learning stats</p>
        </div>
      </div>

      {stats && (
        <>
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-num" style={{color:'var(--warning)'}}>{stats.dueToday}</div>
              <div className="stat-label">Due Today</div>
            </div>
            <div className="stat-card">
              <div className="stat-num">{stats.newCards}</div>
              <div className="stat-label">New Cards</div>
            </div>
            <div className="stat-card">
              <div className="stat-num" style={{color:'var(--success)'}}>{stats.mastered}</div>
              <div className="stat-label">Mastered (21+ days)</div>
            </div>
            <div className="stat-card">
              <div className="stat-num">{stats.totalReviewed}</div>
              <div className="stat-label">Total Reviewed</div>
            </div>
          </div>

          <div className="streak-row">
            <div className="streak-card">
              <span className="streak-icon">🔥</span>
              <div>
                <div className="streak-num">{stats.currentStreak}</div>
                <div className="streak-label">Current Streak</div>
              </div>
            </div>
            <div className="streak-card">
              <span className="streak-icon">🏆</span>
              <div>
                <div className="streak-num">{stats.longestStreak}</div>
                <div className="streak-label">Best Streak</div>
              </div>
            </div>
          </div>
        </>
      )}

      {due.length > 0 && (
        <div className="due-section">
          <h2 className="section-title">Due Cards ({due.length})</h2>
          <div className="due-list">
            {due.slice(0, 10).map((card) => (
              <div key={card.id} className="due-item">
                <span className="due-deck">{card.deck_title}</span>
                <span className="due-front">{card.front.slice(0, 80)}{card.front.length > 80 ? '…' : ''}</span>
                <span className="due-date">{new Date(card.due_date).toLocaleDateString()}</span>
              </div>
            ))}
            {due.length > 10 && (
              <p className="due-more">+{due.length - 10} more cards due</p>
            )}
          </div>
        </div>
      )}

      {due.length === 0 && stats?.dueToday === 0 && (
        <div className="empty-state">
          <div className="empty-icon">✅</div>
          <p>You're all caught up! Nothing due right now.</p>
        </div>
      )}
    </div>
  );
}
