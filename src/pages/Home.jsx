import ErrorMessage from '../components/ErrorMessage.jsx';
import Hero from '../components/Hero.jsx';
import Loading from '../components/Loading.jsx';
import MovieRow from '../components/MovieRow.jsx';
import { useAppContext } from '../context/AppContext.jsx';
import { useMovies } from '../hooks/useMovies.js';
import {
  fetchPopularMovies,
  fetchTopRatedMovies,
  fetchTrendingMovies,
  fetchUpcomingMovies,
} from '../services/movieApi.js';

export default function Home() {
  const { navigate } = useAppContext();

  const { data, loading, error, retry } = useMovies(async (signal) => {
    const [trending, popular, topRated, upcoming] = await Promise.all([
      fetchTrendingMovies({ signal }),
      fetchPopularMovies({ signal }),
      fetchTopRatedMovies({ signal }),
      fetchUpcomingMovies({ signal }),
    ]);

    return { trending, popular, topRated, upcoming };
  }, 'home-sections');

  if (loading) {
    return (
      <div className="container-xl py-5">
        <Loading message="Loading trending movies and collections..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="container-xl py-5">
        <ErrorMessage
          title="Unable to load MoviesHub"
          message={error.message}
          errorCode={error.code}
          onRetry={retry}
        />
      </div>
    );
  }

  const featuredMovie =
    (data?.trending || []).find((movie) => movie.backdrop_path) || data?.trending?.[0] || null;

  return (
    <div>
      {featuredMovie ? (
        <Hero item={featuredMovie} mediaType="movie" kicker="Trending This Week" />
      ) : null}

      <MovieRow
        title="Trending Now"
        items={data?.trending || []}
        mediaType="movie"
        actionLabel="Browse Movies"
        onAction={() => navigate('/movies')}
      />

      <MovieRow
        title="Popular Movies"
        items={data?.popular || []}
        mediaType="movie"
        actionLabel="See All"
        onAction={() => navigate('/movies?category=popular')}
      />

      <MovieRow
        title="Top Rated Movies"
        items={data?.topRated || []}
        mediaType="movie"
        actionLabel="See All"
        onAction={() => navigate('/movies?category=top_rated')}
      />

      <MovieRow
        title="Upcoming Movies"
        items={data?.upcoming || []}
        mediaType="movie"
        actionLabel="See All"
        onAction={() => navigate('/movies?category=upcoming')}
      />
    </div>
  );
}
