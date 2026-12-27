import { useState } from 'react';
import { useAppContext } from '../context/AppContext.jsx';
import {
  formatRating,
  getImageUrl,
  getMediaTitle,
  getReleaseYear,
  truncateText,
} from '../utils/helpers.js';
import { buildDetailsPath } from '../utils/navigation.js';

export default function Hero({ item, mediaType = 'movie', kicker = 'Featured Tonight' }) {
  const { navigate, toggleWatchlistItem, checkInWatchlist } = useAppContext();
  const [imageError, setImageError] = useState(false);

  if (!item) {
    return null;
  }

  const title = getMediaTitle(item);
  const year = getReleaseYear(item);
  const rating = formatRating(item.vote_average);
  const resolvedType = item.media_type || mediaType;
  const backdropUrl = getImageUrl(item.backdrop_path, 'original');
  const detailsPath = buildDetailsPath(item.id, resolvedType);
  const saved = checkInWatchlist(item.id, resolvedType);

  return (
    <section className="mh-hero" aria-label={`Featured: ${title}`}>
      {backdropUrl && !imageError ? (
        <img
          src={backdropUrl}
          alt={`${title} backdrop`}
          className="mh-hero-media"
          referrerPolicy="no-referrer"
          onError={() => setImageError(true)}
        />
      ) : (
        <div className="mh-hero-fallback" aria-hidden="true" />
      )}

      <div className="mh-hero-scrim" aria-hidden="true" />

      <div className="mh-hero-content">
        <div className="container-xl">
          <div className="mh-hero-inner">
            <p className="mh-hero-kicker">{kicker}</p>
            <h1 className="mh-hero-title">{title}</h1>

            <div className="mh-meta-line">
              <span className="mh-rating-text">Rating {rating}</span>
              <span className="mh-meta-dot" aria-hidden="true">·</span>
              <span className="mh-tabular">{year}</span>
              <span className="mh-meta-dot" aria-hidden="true">·</span>
              <span>{resolvedType === 'tv' ? 'TV Series' : 'Feature Film'}</span>
            </div>

            {item.overview ? (
              <p className="mh-hero-overview">{truncateText(item.overview, 220)}</p>
            ) : null}

            <div className="mh-hero-actions">
              <a
                href={detailsPath}
                className="mh-btn mh-btn-primary"
                onClick={(event) => {
                  event.preventDefault();
                  navigate(detailsPath);
                }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <polygon points="6,4 20,12 6,20" />
                </svg>
                <span>View Details</span>
              </a>

              <button
                type="button"
                className="mh-btn mh-btn-secondary"
                onClick={() => toggleWatchlistItem({ ...item, media_type: resolvedType })}
              >
                {saved ? (
                  <>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    <span>In My List</span>
                  </>
                ) : (
                  <>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                      <line x1="12" y1="5" x2="12" y2="19" />
                      <line x1="5" y1="12" x2="19" y2="12" />
                    </svg>
                    <span>Add to My List</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
