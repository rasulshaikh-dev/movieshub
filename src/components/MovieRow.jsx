import { useRef } from 'react';
import MovieCard from './MovieCard.jsx';

export default function MovieRow({ title, items = [], mediaType = 'movie', actionLabel, onAction }) {
  const scrollRef = useRef(null);

  if (!Array.isArray(items) || items.length === 0) {
    return null;
  }

  function handleScroll(direction) {
    if (!scrollRef.current) {
      return;
    }
    const distance = Math.max(scrollRef.current.clientWidth * 0.75, 320);
    scrollRef.current.scrollBy({
      left: direction === 'left' ? -distance : distance,
      behavior: 'smooth',
    });
  }

  return (
    <section className="mh-section" aria-label={title}>
      <div className="container-xl">
        <div className="mh-section-header">
          <h2 className="mh-section-title">{title}</h2>

          <div className="d-flex align-items-center gap-3">
            {actionLabel && onAction ? (
              <button type="button" className="mh-section-link" onClick={onAction}>
                {actionLabel}
              </button>
            ) : null}

            <div className="mh-row-controls">
              <button
                type="button"
                className="mh-scroll-btn"
                aria-label={`Scroll ${title} left`}
                onClick={() => handleScroll('left')}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <polyline points="15 18 9 12 15 6" />
                </svg>
              </button>
              <button
                type="button"
                className="mh-scroll-btn"
                aria-label={`Scroll ${title} right`}
                onClick={() => handleScroll('right')}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        <div className="mh-row-wrapper">
          <div className="mh-row-scroll" ref={scrollRef}>
            {items.map((item) => (
              <div className="mh-row-item" key={`${mediaType}-${item.id}`}>
                <MovieCard item={item} mediaType={mediaType} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
