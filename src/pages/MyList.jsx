import MovieCard from '../components/MovieCard.jsx';
import { useAppContext } from '../context/AppContext.jsx';

export default function MyList() {
  const { watchlist, removeWatchlistItem, navigate } = useAppContext();

  return (
    <div className="pb-5">
      <div className="mh-page-header">
        <div className="container-xl">
          <h1 className="mh-page-title">My List</h1>
          <p className="mh-page-subtitle mh-tabular">
            {watchlist.length === 0
              ? 'Your saved movies and TV shows will appear here.'
              : `${watchlist.length} ${watchlist.length === 1 ? 'title' : 'titles'} saved in this browser.`}
          </p>
        </div>
      </div>

      <div className="container-xl">
        {watchlist.length === 0 ? (
          <div className="mh-state-panel">
            <div className="mh-state-icon" aria-hidden="true">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
              </svg>
            </div>
            <h2 className="mh-state-title">Your watchlist is empty</h2>
            <p className="mh-state-text">
              Save movies and TV shows you want to watch later. Your list persists automatically in
              localStorage.
            </p>
            <div className="d-flex flex-wrap justify-content-center gap-2">
              <button
                type="button"
                className="mh-btn mh-btn-primary"
                onClick={() => navigate('/movies')}
              >
                Explore Movies
              </button>
              <button
                type="button"
                className="mh-btn mh-btn-outline"
                onClick={() => navigate('/tv')}
              >
                Browse TV Shows
              </button>
            </div>
          </div>
        ) : (
          <div className="row row-cols-2 row-cols-sm-3 row-cols-md-4 row-cols-lg-5 g-3 g-md-4">
            {watchlist.map((item) => (
              <div className="col" key={`${item.media_type || 'movie'}-${item.id}`}>
                <MovieCard
                  item={item}
                  mediaType={item.media_type || 'movie'}
                  showRemoveButton
                  onRemove={removeWatchlistItem}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
