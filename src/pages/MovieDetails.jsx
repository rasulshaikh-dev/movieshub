import { useState } from 'react';
import ErrorMessage from '../components/ErrorMessage.jsx';
import Loading from '../components/Loading.jsx';
import Trailer from '../components/Trailer.jsx';
import { useAppContext } from '../context/AppContext.jsx';
import { useMovies } from '../hooks/useMovies.js';
import {
  fetchMovieCredits,
  fetchMovieDetails,
  fetchMovieVideos,
  fetchTVCredits,
  fetchTVDetails,
  fetchTVVideos,
} from '../services/movieApi.js';
import {
  formatDate,
  formatRating,
  formatRuntime,
  getImageUrl,
  getMediaTitle,
  getReleaseDate,
} from '../utils/helpers.js';

function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return '?';
  }
  return parts
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

export default function MovieDetails() {
  const { route, navigate, toggleWatchlistItem, checkInWatchlist } = useAppContext();
  const [posterError, setPosterError] = useState(false);
  const [backdropError, setBackdropError] = useState(false);

  const mediaType = route.mediaType === 'tv' ? 'tv' : 'movie';
  const mediaId = route.id;

  const { data, loading, error, retry } = useMovies(async (signal) => {
    if (mediaType === 'tv') {
      const [details, credits, videos] = await Promise.all([
        fetchTVDetails(mediaId, { signal }),
        fetchTVCredits(mediaId, { signal }).catch(() => ({ cast: [] })),
        fetchTVVideos(mediaId, { signal }).catch(() => []),
      ]);
      return { details, cast: credits.cast || [], videos };
    }

    const [details, credits, videos] = await Promise.all([
      fetchMovieDetails(mediaId, { signal }),
      fetchMovieCredits(mediaId, { signal }).catch(() => ({ cast: [] })),
      fetchMovieVideos(mediaId, { signal }).catch(() => []),
    ]);
    return { details, cast: credits.cast || [], videos };
  }, `${mediaType}-${mediaId}`);

  if (loading) {
    return (
      <div className="container-xl py-5">
        <Loading message="Loading title details..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="container-xl py-5">
        <button
          type="button"
          className="mh-back-btn"
          onClick={() => navigate(mediaType === 'tv' ? '/tv' : '/movies')}
        >
          ← Back to {mediaType === 'tv' ? 'TV Shows' : 'Movies'}
        </button>
        <ErrorMessage
          title="Could not load title details"
          message={error.message}
          errorCode={error.code}
          onRetry={retry}
        />
      </div>
    );
  }

  const item = data?.details;
  if (!item) {
    return (
      <div className="container-xl py-5">
        <ErrorMessage
          title="Title not found"
          message="We could not find details for this title."
          onRetry={retry}
        />
      </div>
    );
  }

  const title = getMediaTitle(item);
  const backdropUrl = getImageUrl(item.backdrop_path, 'original');
  const posterUrl = getImageUrl(item.poster_path, 'w500');
  const releaseDate = formatDate(getReleaseDate(item));
  const rating = formatRating(item.vote_average);
  const runtimeMinutes =
    mediaType === 'tv'
      ? Array.isArray(item.episode_run_time) && item.episode_run_time[0]
        ? item.episode_run_time[0]
        : 0
      : item.runtime;
  const runtimeLabel =
    mediaType === 'tv' && item.number_of_seasons
      ? `${item.number_of_seasons} ${item.number_of_seasons === 1 ? 'Season' : 'Seasons'}`
      : formatRuntime(runtimeMinutes);
  const genres = Array.isArray(item.genres)
    ? item.genres.map((genre) => genre.name).filter(Boolean)
    : [];
  const castList = (data?.cast || []).slice(0, 12);
  const saved = checkInWatchlist(item.id, mediaType);

  return (
    <div className="pb-5">
      <section className="mh-details-hero">
        {backdropUrl && !backdropError ? (
          <img
            src={backdropUrl}
            alt=""
            className="mh-details-backdrop"
            referrerPolicy="no-referrer"
            onError={() => setBackdropError(true)}
          />
        ) : null}
        <div className="mh-details-scrim" aria-hidden="true" />

        <div className="mh-details-content">
          <div className="container-xl">
            <button
              type="button"
              className="mh-back-btn"
              onClick={() => {
                if (window.history.length > 1) {
                  window.history.back();
                } else {
                  navigate('/');
                }
              }}
            >
              ← Back
            </button>

            <div className="row g-4 align-items-start">
              <div className="col-12 col-md-4 col-lg-3">
                <div className="mh-details-poster-frame">
                  {posterUrl && !posterError ? (
                    <img
                      src={posterUrl}
                      alt={`${title} poster`}
                      className="mh-poster-img"
                      referrerPolicy="no-referrer"
                      onError={() => setPosterError(true)}
                    />
                  ) : (
                    <div className="mh-poster-fallback">
                      <span className="mh-poster-fallback-title">{title}</span>
                      <span className="small text-secondary">Poster unavailable</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="col-12 col-md-8 col-lg-9">
                <h1 className="mh-details-title">{title}</h1>
                {item.tagline ? <p className="mh-details-tagline">{item.tagline}</p> : null}

                <div className="mh-meta-line mb-2">
                  <span className="mh-rating-text">★ {rating}</span>
                  <span className="mh-meta-dot" aria-hidden="true">·</span>
                  <span className="mh-tabular">{releaseDate}</span>
                  <span className="mh-meta-dot" aria-hidden="true">·</span>
                  <span className="mh-tabular">{runtimeLabel}</span>
                  <span className="mh-meta-dot" aria-hidden="true">·</span>
                  <span>{mediaType === 'tv' ? 'TV Series' : 'Movie'}</span>
                </div>

                {genres.length > 0 ? (
                  <p className="text-secondary small mb-0">{genres.join(' · ')}</p>
                ) : null}

                <p className="mh-details-overview">
                  {item.overview || 'No overview is currently available for this title.'}
                </p>

                <div className="d-flex flex-wrap gap-3">
                  <button
                    type="button"
                    className={`mh-btn ${saved ? 'mh-btn-secondary' : 'mh-btn-primary'}`}
                    onClick={() => toggleWatchlistItem({ ...item, media_type: mediaType })}
                  >
                    {saved ? 'In My List' : '+ Add to My List'}
                  </button>
                  <button
                    type="button"
                    className="mh-btn mh-btn-outline"
                    onClick={() => navigate('/my-list')}
                  >
                    View My List
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="container-xl">
        <section className="mh-section" aria-label="Trailer">
          <div className="mh-section-header">
            <h2 className="mh-section-title">Trailer</h2>
          </div>
          <Trailer videos={data?.videos || []} title={title} />
        </section>

        <section className="mh-section" aria-label="Cast">
          <div className="mh-section-header">
            <h2 className="mh-section-title">Top Cast</h2>
          </div>

          {castList.length === 0 ? (
            <p className="text-secondary">Cast information is not available for this title.</p>
          ) : (
            <div className="row row-cols-2 row-cols-sm-3 row-cols-md-4 row-cols-lg-6 g-3">
              {castList.map((member) => {
                const profileUrl = getImageUrl(member.profile_path, 'w300');
                return (
                  <div className="col" key={member.credit_id || `${member.id}-${member.name}`}>
                    <article className="mh-cast-card">
                      <div className="mh-cast-photo-frame">
                        {profileUrl ? (
                          <img
                            src={profileUrl}
                            alt={member.name}
                            className="mh-cast-photo"
                            loading="lazy"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <div className="mh-cast-fallback" aria-hidden="true">
                            {getInitials(member.name)}
                          </div>
                        )}
                      </div>
                      <div className="mh-cast-body">
                        <h3 className="mh-cast-name">{member.name}</h3>
                        <p className="mh-cast-role">{member.character || 'Cast'}</p>
                      </div>
                    </article>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
