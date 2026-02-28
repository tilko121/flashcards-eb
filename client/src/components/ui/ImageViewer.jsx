import { useEffect } from 'react';
import './ImageViewer.css';

export function ImageViewer({ src, alt = 'Image', onClose }) {
  useEffect(() => {
    function handleKey(e) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [onClose]);

  return (
    <div className="iv-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <button className="iv-close" onClick={onClose} aria-label="Close">✕</button>
      <img
        className="iv-img"
        src={src}
        alt={alt}
        onClick={(e) => e.stopPropagation()}
      />
    </div>
  );
}
