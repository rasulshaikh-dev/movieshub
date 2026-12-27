import ErrorMessage from '../components/ErrorMessage.jsx';
import Hero from '../components/Hero.jsx';
import Loading from '../components/Loading.jsx';
import MovieCard from '../components/MovieCard.jsx';
import { useMovies } from '../hooks/useMovies.js';
import { fetchPopularTVShows } from '../services/movieApi.js';

export default function TVShows() {
  const { data: shows, loading, error, retry } = useMovies(
    (signal) => fetchPopularTVShows({ signal }),
    'tv-popular'
  );

  if (loading) {
    return (
      <div className="container-xl py-5">
        <Loading message="Loading popular TV shows..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="container-xl py-5">
        <ErrorMessage
          title="Could not load TV shows"
          message={error.message}
          errorCode={error.code}
          onRetry={retry}
        />
      </div>
    );
  }

  const featuredShow = (shows || []).find((show) => show.backdrop_path) || shows?.[0] || null;

  return (
    <div className="pb-5">
      {featuredShow ? (
        <Hero item={featuredShow} mediaType="tv" kicker="Popular TV Series" />
      ) : null}

      <section className="mh-section">
        <div className="container-xl">
          <div className="mh-section-header">
            <h2 className="mh-section-title">Popular TV Shows</h2>
            <span className="text-secondary small mh-tabular">
              {shows ? `${shows.length} titles` : ''}
            </span>
          </div>

          {!shows || shows.length === 0 ? (
            <div className="mh-state-panel">
              <h3 className="mh-state-title">No TV shows found</h3>
              <p className="mh-state-text">
                No popular TV shows were returned. Please try again shortly.
              </p>
              <button type="button" className="mh-btn mh-btn-outline" onClick={retry}>
                Refresh
              </button>
            </div>
          ) : (
            <div className="row row-cols-2 row-cols-sm-3 row-cols-md-4 row-cols-lg-5 g-3 g-md-4">
              {shows.map((show) => (
                <div className="col" key={show.id}>
                  <MovieCard item={{ ...show, media_type: 'tv' }} mediaType="tv" />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
