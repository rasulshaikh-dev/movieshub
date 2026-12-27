import { useEffect, useState } from 'react';
import ErrorMessage from '../components/ErrorMessage.jsx';
import FilterBar from '../components/FilterBar.jsx';
import Loading from '../components/Loading.jsx';
import MovieCard from '../components/MovieCard.jsx';
import { useAppContext } from '../context/AppContext.jsx';
import { useMovies } from '../hooks/useMovies.js';
import { fetchMoviesByCategory } from '../services/movieApi.js';

const MOVIE_CATEGORIES = [
  { value: 'popular', label: 'Popular' },
  { value: 'top_rated', label: 'Top Rated' },
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'now_playing', label: 'Now Playing' },
];

export default function Movies() {
  const { route, navigate } = useAppContext();
  const initialCategory = MOVIE_CATEGORIES.some((cat) => cat.value === route.category)
    ? route.category
    : 'popular';

  const [category, setCategory] = useState(initialCategory);

  useEffect(() => {
    const nextCategory = MOVIE_CATEGORIES.some((cat) => cat.value === route.category)
      ? route.category
      : 'popular';
    setCategory(nextCategory);
  }, [route.category]);

  const { data: movies, loading, error, retry } = useMovies(
    (signal) => fetchMoviesByCategory(category, { signal }),
    `movies-${category}`
  );

  function handleSelectCategory(nextCategory) {
    setCategory(nextCategory);
    navigate(`/movies?category=${nextCategory}`);
  }

  const activeCategoryLabel =
    MOVIE_CATEGORIES.find((item) => item.value === category)?.label || 'Popular';

  return (
    <div className="pb-5">
      <div className="mh-page-header">
        <div className="container-xl">
          <h1 className="mh-page-title">Movies</h1>
          <p className="mh-page-subtitle mb-3">
            Explore {activeCategoryLabel.toLowerCase()} titles directly from TMDB.
          </p>
          <FilterBar
            options={MOVIE_CATEGORIES}
            activeValue={category}
            onSelect={handleSelectCategory}
            label="Movie categories"
          />
        </div>
      </div>

      <div className="container-xl">
        {loading ? <Loading message={`Loading ${activeCategoryLabel.toLowerCase()} movies...`} /> : null}

        {!loading && error ? (
          <ErrorMessage
            title="Could not load movies"
            message={error.message}
            errorCode={error.code}
            onRetry={retry}
          />
        ) : null}

        {!loading && !error && (!movies || movies.length === 0) ? (
          <div className="mh-state-panel">
            <h2 className="mh-state-title">No movies found</h2>
            <p className="mh-state-text">
              There are no movies available in this category right now.
            </p>
            <button type="button" className="mh-btn mh-btn-outline" onClick={retry}>
              Refresh
            </button>
          </div>
        ) : null}

        {!loading && !error && movies && movies.length > 0 ? (
          <div className="row row-cols-2 row-cols-sm-3 row-cols-md-4 row-cols-lg-5 g-3 g-md-4">
            {movies.map((movie) => (
              <div className="col" key={movie.id}>
                <MovieCard item={movie} mediaType="movie" />
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
