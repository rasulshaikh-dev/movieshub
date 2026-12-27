import { createContext, useContext, useEffect, useState } from 'react';
import {
  addToWatchlist,
  clearAuthUser,
  clearSelectedProfile,
  getAuthUser,
  getRegisteredAccounts,
  getSelectedProfile,
  getWatchlist,
  isInWatchlist,
  registerDemoAccount,
  removeFromWatchlist,
  saveAuthUser,
  saveSelectedProfile,
} from '../utils/storage.js';
import { navigateHistory, parseRoute } from '../utils/navigation.js';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [route, setRoute] = useState(() =>
    parseRoute(window.location.pathname, window.location.search)
  );
  const [user, setUser] = useState(() => getAuthUser());
  const [selectedProfile, setSelectedProfile] = useState(() => getSelectedProfile());
  const [watchlist, setWatchlist] = useState(() => getWatchlist());
  const [authNotice, setAuthNotice] = useState('');

  useEffect(() => {
    function handlePopState() {
      setRoute(parseRoute(window.location.pathname, window.location.search));
    }

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  function navigate(path, options = {}) {
    const targetUrl = new URL(path, window.location.origin);
    navigateHistory(`${targetUrl.pathname}${targetUrl.search}`, options);
    setRoute(parseRoute(targetUrl.pathname, targetUrl.search));
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function login({ email, rememberMe }) {
    const normalizedEmail = email.trim().toLowerCase();
    const accounts = getRegisteredAccounts();
    const matchedAccount = accounts.find((account) => account.email === normalizedEmail);
    const displayName = matchedAccount ? matchedAccount.name : normalizedEmail.split('@')[0];

    const savedUser = saveAuthUser({
      name: displayName,
      email: normalizedEmail,
      rememberMe,
    });

    setUser(savedUser);
    setAuthNotice('');
    navigate('/profiles', { replace: true });
  }

  function register({ name, email }) {
    registerDemoAccount({ name, email });
    setAuthNotice('Demo account created. Please sign in to continue.');
    navigate('/login', { replace: true });
  }

  function selectProfile(profile) {
    const saved = saveSelectedProfile(profile);
    if (saved) {
      setSelectedProfile(saved);
      navigate('/', { replace: true });
    }
  }

  function logout() {
    clearAuthUser();
    clearSelectedProfile();
    setUser(null);
    setSelectedProfile(null);
    setAuthNotice('');
    navigate('/login', { replace: true });
  }

  function toggleWatchlistItem(item) {
    const mediaType = item.media_type || (item.first_air_date ? 'tv' : 'movie');
    if (isInWatchlist(item.id, mediaType, watchlist)) {
      const updated = removeFromWatchlist(item.id, mediaType);
      setWatchlist(updated);
      return false;
    }

    const result = addToWatchlist({ ...item, media_type: mediaType });
    setWatchlist(result.list);
    return result.added;
  }

  function removeWatchlistItem(id, mediaType = 'movie') {
    const updated = removeFromWatchlist(id, mediaType);
    setWatchlist(updated);
  }

  function checkInWatchlist(id, mediaType = 'movie') {
    return isInWatchlist(id, mediaType, watchlist);
  }

  const value = {
    route,
    navigate,
    user,
    selectedProfile,
    watchlist,
    authNotice,
    setAuthNotice,
    login,
    register,
    selectProfile,
    logout,
    toggleWatchlistItem,
    removeWatchlistItem,
    checkInWatchlist,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used inside AppProvider.');
  }
  return context;
}
