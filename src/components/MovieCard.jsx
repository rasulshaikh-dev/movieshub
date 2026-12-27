import { useState } from 'react';
import { useAppContext } from '../context/AppContext.jsx';
import {
  formatRating,
  getImageUrl,
  getMediaTitle,
  getReleaseYear,
} from '../utils/helpers.js';
import { buildDetailsPath } from '../utils/navigation.js';

export default function MovieCard({
  item,
  mediaType = 'movie',
  showRemoveButton = false,
  onRemove,
}) {
  const { navigate } = useAppContext();
  const [imageError, setImageError] = useState(false);

  if (!item) {
    return null;
  }

  const title = getMediaTitle(item);
  const year = getReleaseYear(item);
  const rating = formatRating(item.vote_average);
  const resolvedType = item.media_type || (item.first_air_date ? 'tv' : mediaType);
  const posterUrl = getImageUrl(item.poster_path, 'w500');
  const detailsPath = buildDetailsPath(item.id, resolvedType);

  function handleOpen(event) {
    event.preventDefault();
    navigate(detailsPath);
  }

  return (
    <article className="mh-movie-card">
      <a href={detailsPath} className="mh-card-link" onClick={handleOpen}>
        <div className="mh-poster-frame">
          {posterUrl && !imageError ? (
            <img
              src={posterUrl}
              alt={`${title} poster`}
              className="mh-poster-img"
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={() => setImageError(true)}
            />
          ) : (
            <div className="mh-poster-fallback">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="2" y="4" width="20" height="16" rx="2" />
                <line x1="7" y1="4" x2="7" y2="20" />
                <line x1="17" y1="4" x2="17" y2="20" />
                <line x1="2" y1="12" x2="22" y2="12" />
              </svg>
              <span className="mh-poster-fallback-title">{title}</span>
              <span className="small text-secondary">Poster unavailable</span>
            </div>
          )}
        </div>

        <div className="mh-card-body">
          <h3 className="mh-card-title">{title}</h3>
          <div className="mh-card-meta">
            <span className="mh-rating-text">★ {rating}</span>
            <span className="mh-meta-dot" aria-hidden="true">·</span>
            <span>{year}</span>
            <span className="mh-meta-dot" aria-hidden="true">·</span>
            <span>{resolvedType === 'tv' ? 'TV' : 'Movie'}</span>
          </div>
        </div>
      </a>

      {showRemoveButton && onRemove ? (
        <div className="px-3 pb-3">
          <div className="mh-card-action-row">
            <button
              type="button"
              className="mh-btn mh-btn-outline mh-btn-sm w-100"
              aria-label={`Remove ${title} from My List`}
              onClick={() => onRemove(item.id, resolvedType)}
            >
              Remove
            </button>
          </div>
        </div>
      ) : null}
    </article>
  );
}
