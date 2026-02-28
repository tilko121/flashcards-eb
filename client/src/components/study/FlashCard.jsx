import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { ImageViewer } from '../ui/ImageViewer.jsx';
import './FlashCard.css';

export function FlashCard({ front, back, hint, imageUrl, isFlipped, onFlip }) {
  const [viewing, setViewing] = useState(false);

  function handleImageClick(e) {
    e.stopPropagation(); // don't flip the card
    setViewing(true);
  }

  return (
    <>
      <div
        className={`fc-scene${!isFlipped ? ' fc-clickable' : ''}`}
        onClick={!isFlipped ? onFlip : undefined}
        role={!isFlipped ? 'button' : undefined}
        tabIndex={!isFlipped ? 0 : undefined}
        onKeyDown={!isFlipped ? (e) => e.code === 'Enter' && onFlip() : undefined}
      >
        <div className={`fc-card${isFlipped ? ' is-flipped' : ''}`}>
          <div className="fc-face fc-front">
            <div className="fc-label">Question</div>
            <div className="fc-content">
              <ReactMarkdown>{front}</ReactMarkdown>
            </div>
            {imageUrl && (
              <img src={imageUrl} alt="card illustration" className="fc-image fc-image-clickable" onClick={handleImageClick} />
            )}
            {hint && <div className="fc-hint">💡 {hint}</div>}
            <div className="fc-tap-hint">tap to flip</div>
          </div>
          <div className="fc-face fc-back">
            <div className="fc-label">Answer</div>
            <div className="fc-content">
              <ReactMarkdown>{back}</ReactMarkdown>
            </div>
            {imageUrl && (
              <img src={imageUrl} alt="card illustration" className="fc-image fc-image-clickable" onClick={handleImageClick} />
            )}
          </div>
        </div>
      </div>

      {viewing && <ImageViewer src={imageUrl} onClose={() => setViewing(false)} />}
    </>
  );
}
