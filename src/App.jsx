import { useEffect } from 'react';
import Navbar from './components/Navbar.jsx';
import { AppProvider, useAppContext } from './context/AppContext.jsx';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import MovieDetails from './pages/MovieDetails.jsx';
import Movies from './pages/Movies.jsx';
import MyList from './pages/MyList.jsx';
import NotFound from './pages/NotFound.jsx';
import Profiles from './pages/Profiles.jsx';
import Register from './pages/Register.jsx';
import Search from './pages/Search.jsx';
import TVShows from './pages/TVShows.jsx';

function Footer() {
  const { navigate } = useAppContext();

  function handleLink(event, path) {
    event.preventDefault();
    navigate(path);
  }

  return (
    <footer className="movieshub-footer">
      <div className="container-xl">
        <div className="d-flex flex-column flex-md-row align-items-start align-items-md-center justify-content-between gap-3">
          <div>
            <p className="movieshub-footer-text fw-semibold text-light mb-1">MoviesHub</p>
            <p className="movieshub-footer-note">
              Enjoy a world of entertainment with MoviesHub. 
            </p>
          </div>
          <div className="d-flex flex-wrap gap-3">
            <a href="/" className="movieshub-footer-link" onClick={(e) => handleLink(e, '/')}>
              Home
            </a>
            <a href="/movies" className="movieshub-footer-link" onClick={(e) => handleLink(e, '/movies')}>
              Movies
            </a>
            <a href="/tv" className="movieshub-footer-link" onClick={(e) => handleLink(e, '/tv')}>
              TV Shows
            </a>
            <a href="/my-list" className="movieshub-footer-link" onClick={(e) => handleLink(e, '/my-list')}>
              My List
            </a>
            <a href="/search" className="movieshub-footer-link" onClick={(e) => handleLink(e, '/search')}>
              Search
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

function AppShell() {
  const { route, user, selectedProfile, navigate } = useAppContext();

  const isAuthPage = route.page === 'login' || route.page === 'register';
  const isProfilesPage = route.page === 'profiles';

  useEffect(() => {
    if (!user && !isAuthPage) {
      navigate('/login', { replace: true });
      return;
    }

    if (user && isAuthPage) {
      navigate(selectedProfile ? '/' : '/profiles', { replace: true });
      return;
    }

    if (user && !selectedProfile && !isProfilesPage && !isAuthPage && route.page !== 'not-found') {
      navigate('/profiles', { replace: true });
    }
  }, [user, selectedProfile, route.page]);

  if (!user) {
    return route.page === 'register' ? <Register /> : <Login />;
  }

  if (route.page === 'profiles' || !selectedProfile) {
    return <Profiles />;
  }

  function renderPage() {
    switch (route.page) {
      case 'home':
        return <Home />;
      case 'movies':
        return <Movies />;
      case 'tv':
        return <TVShows />;
      case 'my-list':
        return <MyList />;
      case 'search':
        return <Search />;
      case 'details':
        return <MovieDetails />;
      default:
        return <NotFound />;
    }
  }

  return (
    <div className="movieshub-app">
      <a href="#main-content" className="mh-skip-link">
        Skip to content
      </a>
      <Navbar />
      <main id="main-content" className="movieshub-main">
        {renderPage()}
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
