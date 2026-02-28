import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { decksApi } from '../api/decks.api.js';
import { useAuthStore } from '../store/auth.store.js';
import { DeckForm } from '../components/decks/DeckForm.jsx';
import { DeckSettingsModal } from '../components/decks/DeckSettingsModal.jsx';
import { CardForm } from '../components/cards/CardForm.jsx';
import { ImportModal } from '../components/import-export/ImportModal.jsx';
import { Spinner } from '../components/ui/Spinner.jsx';
import { ImageViewer } from '../components/ui/ImageViewer.jsx';
import './DeckDetailPage.css';

const CARD_PAGE_SIZE = 50;

export function DeckDetailPage() {
  const { deckId } = useParams();
  const navigate = useNavigate();
  const { hasRole } = useAuthStore();

  const [deck, setDeck] = useState(null);
  const [cardsResp, setCardsResp] = useState({ data: [], total: 0, pages: 1 });
  const [cardPage, setCardPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [viewImage, setViewImage] = useState(null);
  const [notification, setNotification] = useState('');
  const imageInputRef = useRef(null);
  const [uploadingFor, setUploadingFor] = useState(null);

  async function fetchCards(p = 1) {
    const resp = await decksApi.listCards(deckId, { page: p, limit: CARD_PAGE_SIZE });
    setCardsResp(resp);
    setCardPage(p);
  }

  async function fetchDeck() {
    try {
      const [d] = await Promise.all([
        decksApi.get(deckId),
        fetchCards(1),
      ]);
      setDeck(d);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchDeck(); }, [deckId]);

  function notify(msg) {
    setNotification(msg);
    setTimeout(() => setNotification(''), 3000);
  }

  async function handleDeleteDeck() {
    if (!confirm(`Delete deck "${deck.title}" and all its cards?`)) return;
    await decksApi.delete(deckId);
    navigate('/dashboard');
  }

  async function handleDeleteCard(cardId) {
    if (!confirm('Delete this card?')) return;
    await decksApi.deleteCard(deckId, cardId);
    await fetchCards(cardPage);
    notify('Card deleted.');
  }

  async function handleClone() {
    try {
      const cloned = await decksApi.clone(deckId);
      notify(`Cloned as "${cloned.title}"`);
      setTimeout(() => navigate(`/decks/${cloned.id}`), 1200);
    } catch {
      notify('Clone failed.');
    }
  }

  function handleImageClick(cardId) {
    setUploadingFor(cardId);
    imageInputRef.current?.click();
  }

  async function handleImageChange(e) {
    const file = e.target.files?.[0];
    if (!file || !uploadingFor) return;
    e.target.value = '';
    try {
      const updated = await decksApi.uploadCardImage(deckId, uploadingFor, file);
      setCardsResp((prev) => ({
        ...prev,
        data: prev.data.map((c) => (c.id === updated.id ? updated : c)),
      }));
      notify('Image uploaded!');
    } catch {
      notify('Image upload failed.');
    } finally {
      setUploadingFor(null);
    }
  }

  if (loading) return <div className="page-loading"><Spinner size="lg" /></div>;
  if (!deck) return <div className="page"><p>Deck not found.</p></div>;

  const isMod = hasRole('moderator');
  const { data: cards, total: cardTotal, pages: cardPages } = cardsResp;

  return (
    <div className="page">
      {/* Hidden image file input */}
      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={handleImageChange}
      />

      {notification && <div className="notification">{notification}</div>}

      <div className="page-header">
        <div>
          <Link to="/dashboard" className="back-link">← Back</Link>
          <h1 className="page-title">{deck.title}</h1>
          {deck.description && <p className="page-sub">{deck.description}</p>}
          {deck.tags?.length > 0 && (
            <div className="deck-tags" style={{marginTop:'0.5rem'}}>
              {deck.tags.map((t) => <span key={t} className="tag">{t}</span>)}
            </div>
          )}
        </div>

        <div className="header-actions">
          <Link to={`/decks/${deckId}/study`} className="btn btn-primary">Study Now</Link>
          {isMod && (
            <>
              <button className="btn btn-ghost btn-sm" onClick={() => setModal('editDeck')}>Edit</button>
              <button className="btn btn-ghost btn-sm" onClick={() => setModal('settings')}>⚙ Settings</button>
              <button className="btn btn-ghost btn-sm" onClick={() => setModal('addCard')}>+ Card</button>
              <button className="btn btn-ghost btn-sm" onClick={() => setModal('import')}>Import</button>
              <button className="btn btn-ghost btn-sm" onClick={handleClone}>Clone</button>
              <button className="btn btn-ghost btn-sm" onClick={() => decksApi.exportJson(deckId)}>↓ JSON</button>
              <button className="btn btn-ghost btn-sm" onClick={() => decksApi.exportCsv(deckId)}>↓ CSV</button>
              <button className="btn btn-danger btn-sm" onClick={handleDeleteDeck}>Delete</button>
            </>
          )}
          {!isMod && (
            <>
              <button className="btn btn-ghost btn-sm" onClick={() => decksApi.exportJson(deckId)}>↓ JSON</button>
              <button className="btn btn-ghost btn-sm" onClick={() => decksApi.exportCsv(deckId)}>↓ CSV</button>
            </>
          )}
        </div>
      </div>

      <p className="card-count-label">{cardTotal} card{cardTotal !== 1 ? 's' : ''}</p>

      {cards.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🃏</div>
          <p>No cards yet. {isMod ? 'Add some cards or import a file!' : 'No cards available.'}</p>
        </div>
      ) : (
        <>
          <div className="card-list">
            {cards.map((card) => (
              <div key={card.id} className="card-item">
                <div className="card-sides">
                  <div className="card-side">
                    <div className="side-label">Front</div>
                    <div className="side-text">{card.front}</div>
                  </div>
                  <div className="card-divider">→</div>
                  <div className="card-side">
                    <div className="side-label">Back</div>
                    <div className="side-text">{card.back}</div>
                  </div>
                </div>
                {card.image_url && (
                  <div className="card-image-wrap">
                    <img
                      src={card.image_url}
                      alt="card illustration"
                      className="card-image card-image-clickable"
                      onClick={() => setViewImage(card.image_url)}
                    />
                  </div>
                )}
                {card.hint && <div className="card-hint">💡 {card.hint}</div>}
                {isMod && (
                  <div className="card-actions">
                    <button className="btn btn-ghost btn-sm" onClick={() => setModal({ type: 'editCard', card })}>Edit</button>
                    <button className="btn btn-ghost btn-sm" onClick={() => handleImageClick(card.id)}>
                      {card.image_url ? '🖼 Change Image' : '🖼 Add Image'}
                    </button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDeleteCard(card.id)}>Delete</button>
                  </div>
                )}
              </div>
            ))}
          </div>

          {cardPages > 1 && (
            <div className="pagination">
              <button
                className="btn btn-ghost btn-sm"
                disabled={cardPage === 1}
                onClick={() => fetchCards(cardPage - 1)}
              >← Prev</button>
              <span className="pagination-info">Page {cardPage} of {cardPages}</span>
              <button
                className="btn btn-ghost btn-sm"
                disabled={cardPage === cardPages}
                onClick={() => fetchCards(cardPage + 1)}
              >Next →</button>
            </div>
          )}
        </>
      )}

      {modal === 'editDeck' && (
        <DeckForm
          deck={deck}
          onSave={(data) => decksApi.update(deckId, data).then((d) => setDeck(d))}
          onClose={() => setModal(null)}
        />
      )}
      {modal === 'settings' && (
        <DeckSettingsModal
          deck={deck}
          onSave={(data) => decksApi.updateSettings(deckId, data).then((d) => setDeck(d))}
          onClose={() => setModal(null)}
        />
      )}
      {modal === 'addCard' && (
        <CardForm
          onSave={async (data) => {
            const c = await decksApi.createCard(deckId, data);
            setCardsResp((prev) => ({ ...prev, data: [...prev.data, c], total: prev.total + 1 }));
          }}
          onClose={() => setModal(null)}
        />
      )}
      {modal?.type === 'editCard' && (
        <CardForm
          card={modal.card}
          onSave={(data) =>
            decksApi.updateCard(deckId, modal.card.id, data).then((c) =>
              setCardsResp((prev) => ({
                ...prev,
                data: prev.data.map((x) => (x.id === c.id ? c : x)),
              }))
            )
          }
          onClose={() => setModal(null)}
        />
      )}
      {modal === 'import' && (
        <ImportModal
          deckId={deckId}
          onSuccess={(count) => { notify(`Imported ${count} cards!`); fetchCards(1); fetchDeck(); }}
          onClose={() => setModal(null)}
        />
      )}

      {viewImage && <ImageViewer src={viewImage} onClose={() => setViewImage(null)} />}
    </div>
  );
}
