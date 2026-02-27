import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { decksApi } from '../api/decks.api.js';
import { progressApi } from '../api/progress.api.js';
import { useAuthStore } from '../store/auth.store.js';
import { DeckForm } from '../components/decks/DeckForm.jsx';
import { Spinner } from '../components/ui/Spinner.jsx';
import './DashboardPage.css';

const PAGE_SIZE = 12;

export function DashboardPage() {
  const [decksResp, setDecksResp] = useState({ data: [], total: 0, pages: 1 });
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [page, setPage] = useState(1);
  const { hasRole } = useAuthStore();

  const fetchDecks = useCallback(async (p, q) => {
    const d = await decksApi.list({ page: p, limit: PAGE_SIZE, q });
    setDecksResp(d);
  }, []);

  async function fetchAll(p = 1, q = '') {
    try {
      const [, s] = await Promise.all([fetchDecks(p, q), progressApi.getStats()]);
      setStats(s);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchAll(1, ''); }, []);

  function handleSearch(e) {
    e.preventDefault();
    const q = searchInput.trim();
    setSearch(q);
    setPage(1);
    fetchDecks(1, q);
  }

  function handleClearSearch() {
    setSearchInput('');
    setSearch('');
    setPage(1);
    fetchDecks(1, '');
  }

  function handlePage(newPage) {
    setPage(newPage);
    fetchDecks(newPage, search);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleCreate(data) {
    await decksApi.create(data);
    fetchDecks(page, search);
  }

  if (loading) return <div className="page-loading"><Spinner size="lg" /></div>;

  const { data: decks, total, pages } = decksResp;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-sub">Your flashcard decks</p>
        </div>
        {hasRole('moderator') && (
          <button className="btn btn-primary" onClick={() => setShowForm(true)}>+ New Deck</button>
        )}
      </div>

      {stats && (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-num">{stats.dueToday}</div>
            <div className="stat-label">Due Today</div>
          </div>
          <div className="stat-card">
            <div className="stat-num">{stats.newCards}</div>
            <div className="stat-label">New Cards</div>
          </div>
          <div className="stat-card">
            <div className="stat-num">{stats.mastered}</div>
            <div className="stat-label">Mastered</div>
          </div>
          <div className="stat-card">
            <div className="stat-num">{stats.currentStreak ?? 0}🔥</div>
            <div className="stat-label">Day Streak</div>
          </div>
        </div>
      )}

      <form onSubmit={handleSearch} className="search-bar">
        <input
          className="search-input"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Search decks by title, description, or tags…"
        />
        <button type="submit" className="btn btn-ghost">Search</button>
        {search && (
          <button type="button" className="btn btn-ghost" onClick={handleClearSearch}>✕ Clear</button>
        )}
      </form>

      {search && (
        <p className="search-info">{total} result{total !== 1 ? 's' : ''} for "{search}"</p>
      )}

      {decks.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📚</div>
          <p>{search ? 'No decks match your search.' : (hasRole('moderator') ? 'Create your first deck!' : 'Ask a moderator to create decks.')}</p>
        </div>
      ) : (
        <>
          <div className="deck-grid">
            {decks.map((deck) => (
              <Link key={deck.id} to={`/decks/${deck.id}`} className="deck-card">
                <div className="deck-card-header">
                  <h3 className="deck-title">{deck.title}</h3>
                  <span className="deck-count">{deck.card_count} cards</span>
                </div>
                {deck.description && <p className="deck-desc">{deck.description}</p>}
                {deck.tags?.length > 0 && (
                  <div className="deck-tags">
                    {deck.tags.map((t) => <span key={t} className="tag">{t}</span>)}
                  </div>
                )}
                <div className="deck-meta">by {deck.creator}</div>
              </Link>
            ))}
          </div>

          {pages > 1 && (
            <div className="pagination">
              <button
                className="btn btn-ghost btn-sm"
                disabled={page === 1}
                onClick={() => handlePage(page - 1)}
              >← Prev</button>
              <span className="pagination-info">Page {page} of {pages}</span>
              <button
                className="btn btn-ghost btn-sm"
                disabled={page === pages}
                onClick={() => handlePage(page + 1)}
              >Next →</button>
            </div>
          )}
        </>
      )}

      {showForm && (
        <DeckForm
          onSave={handleCreate}
          onClose={() => setShowForm(false)}
        />
      )}
    </div>
  );
}
