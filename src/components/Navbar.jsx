import { useEffect, useRef, useState } from 'react';
import { useAppContext } from '../context/AppContext.jsx';

const NAV_ITEMS = [
  { label: 'Home', path: '/', page: 'home' },
  { label: 'Movies', path: '/movies', page: 'movies' },
  { label: 'TV Shows', path: '/tv', page: 'tv' },
  { label: 'My List', path: '/my-list', page: 'my-list' },
];

export default function Navbar() {
  const { route, navigate, user, selectedProfile, watchlist, logout } = useAppContext();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleOutsideClick(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        setMobileNavOpen(false);
      }
    }

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  function handleNavClick(event, path) {
    event.preventDefault();
    setMobileNavOpen(false);
    setMenuOpen(false);
    navigate(path);
  }

  return (
    <header className="mh-navbar">
      <div className="container-xl">
        <div className="mh-navbar-inner">
          <a
            href="/"
            className="mh-brand"
            onClick={(event) => handleNavClick(event, '/')}
          >
            Movies<span className="mh-brand-accent">Hub</span>
          </a>

          <nav aria-label="Primary navigation">
            <ul className="mh-nav-links">
              {NAV_ITEMS.map((item) => {
                const isActive = route.page === item.page;
                return (
                  <li key={item.path}>
                    <a
                      href={item.path}
                      className={`mh-nav-link ${isActive ? 'is-active' : ''}`}
                      aria-current={isActive ? 'page' : undefined}
                      onClick={(event) => handleNavClick(event, item.path)}
                    >
                      {item.label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="mh-nav-actions">
            <div className="mh-nav-desktop-actions d-lg-flex align-items-center gap-2">
              <a
                href="/search"
                className="mh-nav-icon-btn"
                aria-label="Search movies and TV shows"
                onClick={(event) => handleNavClick(event, '/search')}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="11" cy="11" r="7" />
                  <line x1="20" y1="20" x2="16.2" y2="16.2" />
                </svg>
              </a>

              <div className="mh-profile-dropdown" ref={dropdownRef}>
                <button
                  type="button"
                  className="mh-profile-btn"
                  aria-expanded={menuOpen}
                  aria-haspopup="menu"
                  aria-label="Open profile menu"
                  onClick={() => setMenuOpen((prev) => !prev)}
                >
                  {selectedProfile && selectedProfile.avatar ? (
                    <span className="mh-nav-avatar-frame">
                      <img
                        src={selectedProfile.avatar}
                        alt=""
                        className="mh-nav-avatar-img"
                      />
                    </span>
                  ) : null}
                  <span>{selectedProfile ? selectedProfile.name : 'Profile'}</span>
                </button>

                {menuOpen ? (
                  <div className="mh-dropdown-panel" role="menu">
                    <div className="mh-dropdown-header">
                      <p className="mh-dropdown-name">{selectedProfile ? selectedProfile.name : user?.name || 'Guest'}</p>
                      <p className="mh-dropdown-email">{user?.email || 'Demo session'}</p>
                    </div>
                    <button
                      type="button"
                      role="menuitem"
                      className="mh-dropdown-item"
                      onClick={(event) => handleNavClick(event, '/profiles')}
                    >
                      <span>Switch Profile</span>
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      className="mh-dropdown-item"
                      onClick={(event) => handleNavClick(event, '/my-list')}
                    >
                      <span>My List</span>
                      <span className="mh-tabular mh-muted-text">{watchlist.length}</span>
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      className="mh-dropdown-item mh-dropdown-item-danger"
                      onClick={() => {
                        setMenuOpen(false);
                        logout();
                      }}
                    >
                      <span>Sign Out</span>
                    </button>
                  </div>
                ) : null}
              </div>
            </div>

            <button
              type="button"
              className="mh-mobile-toggle"
              aria-expanded={mobileNavOpen}
              aria-label={mobileNavOpen ? 'Close navigation menu' : 'Open navigation menu'}
              onClick={() => setMobileNavOpen((prev) => !prev)}
            >
              {mobileNavOpen ? (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              ) : (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <line x1="4" y1="7" x2="20" y2="7" />
                  <line x1="4" y1="12" x2="20" y2="12" />
                  <line x1="4" y1="17" x2="20" y2="17" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {mobileNavOpen ? (
          <nav className="mh-mobile-menu d-lg-none" aria-label="Mobile navigation">
            <ul className="mh-mobile-nav-list">
              {NAV_ITEMS.map((item) => (
                <li key={item.path}>
                  <a
                    href={item.path}
                    className={`mh-mobile-nav-link ${route.page === item.page ? 'is-active' : ''}`}
                    onClick={(event) => handleNavClick(event, item.path)}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href="/search"
                  className={`mh-mobile-nav-link ${route.page === 'search' ? 'is-active' : ''}`}
                  onClick={(event) => handleNavClick(event, '/search')}
                >
                  Search
                </a>
              </li>
              <li>
                <a
                  href="/profiles"
                  className="mh-mobile-nav-link"
                  onClick={(event) => handleNavClick(event, '/profiles')}
                >
                  Switch Profile ({selectedProfile ? selectedProfile.name : 'Select'})
                </a>
              </li>
              <li>
                <button
                  type="button"
                  className="mh-mobile-nav-link text-danger"
                  onClick={() => {
                    setMobileNavOpen(false);
                    logout();
                  }}
                >
                  Sign Out
                </button>
              </li>
            </ul>
          </nav>
        ) : null}
      </div>
    </header>
  );
}
