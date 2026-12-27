import { useEffect, useState } from 'react';
import ErrorMessage from '../components/ErrorMessage.jsx';
import Loading from '../components/Loading.jsx';
import MovieCard from '../components/MovieCard.jsx';
import SearchBar from '../components/SearchBar.jsx';
import { useAppContext } from '../context/AppContext.jsx';
import { searchMultiMedia } from '../services/movieApi.js';
import { buildSearchPath } from '../utils/navigation.js';

export default function Search() {
  const { route, navigate } = useAppContext();
  const activeQuery = (route.query || '').trim();

  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchAttempt, setSearchAttempt] = useState(0);

  useEffect(() => {
    if (!activeQuery) {
      setResults([]);
      setError(null);
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    let isMounted = true;

    async function runSearch() {
      setLoading(true);
      setError(null);

      try {
        const items = await searchMultiMedia(activeQuery, { signal: controller.signal });
        if (isMounted) {
          setResults(items);
        }
      } catch (err) {
        if (err && err.name === 'AbortError') {
          return;
        }
        if (isMounted) {
          setError(err);
          setResults([]);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    runSearch();

    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [activeQuery, searchAttempt]);

  function handleSearch(query) {
    navigate(buildSearchPath(query));
  }

  return (
    <div className="pb-5">
      <div className="mh-page-header">
        <div className="container-xl">
          <h1 className="mh-page-title">Search</h1>
          <p className="mh-page-subtitle mb-3">
            Find movies and TV shows by title using the TMDB catalog.
          </p>
          <SearchBar initialQuery={activeQuery} onSearch={handleSearch} />
        </div>
      </div>

      <div className="container-xl">
        {!activeQuery ? (
          <div className="mh-state-panel">
            <h2 className="mh-state-title">Search MoviesHub</h2>
            <p className="mh-state-text mb-0">
              Type a movie or TV show title above to see matching results.
            </p>
          </div>
        ) : null}

        {activeQuery && loading ? (
          <Loading message={`Searching for "${activeQuery}"...`} />
        ) : null}

        {activeQuery && !loading && error ? (
          <ErrorMessage
            title="Search failed"
            message={error.message}
            errorCode={error.code}
            onRetry={() => setSearchAttempt((count) => count + 1)}
          />
        ) : null}

        {activeQuery && !loading && !error && results.length === 0 ? (
          <div className="mh-state-panel">
            <h2 className="mh-state-title">No results found</h2>
            <p className="mh-state-text mb-0">
              We could not find any movies or TV shows matching &ldquo;{activeQuery}&rdquo;. Try a
              different title or spelling.
            </p>
          </div>
        ) : null}

        {activeQuery && !loading && !error && results.length > 0 ? (
          <>
            <div className="mh-section-header">
              <h2 className="mh-section-title">Results for &ldquo;{activeQuery}&rdquo;</h2>
              <span className="text-secondary small mh-tabular">
                {results.length} {results.length === 1 ? 'result' : 'results'}
              </span>
            </div>

            <div className="row row-cols-2 row-cols-sm-3 row-cols-md-4 row-cols-lg-5 g-3 g-md-4">
              {results.map((item) => (
                <div className="col" key={`${item.media_type}-${item.id}`}>
                  <MovieCard item={item} mediaType={item.media_type || 'movie'} />
                </div>
              ))}
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
