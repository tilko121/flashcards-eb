import ReactMarkdown from 'react-markdown';
import './FlashCard.css';

export function FlashCard({ front, back, hint, imageUrl, isFlipped }) {
  return (
    <div className="fc-scene">
      <div className={`fc-card ${isFlipped ? 'is-flipped' : ''}`}>
        <div className="fc-face fc-front">
          <div className="fc-label">Question</div>
          <div className="fc-content">
            <ReactMarkdown>{front}</ReactMarkdown>
          </div>
          {imageUrl && !isFlipped && (
            <img src={imageUrl} alt="card illustration" className="fc-image" />
          )}
          {hint && <div className="fc-hint">💡 {hint}</div>}
        </div>
        <div className="fc-face fc-back">
          <div className="fc-label">Answer</div>
          <div className="fc-content">
            <ReactMarkdown>{back}</ReactMarkdown>
          </div>
          {imageUrl && isFlipped && (
            <img src={imageUrl} alt="card illustration" className="fc-image" />
          )}
        </div>
      </div>
    </div>
  );
}
