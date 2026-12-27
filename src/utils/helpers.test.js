import assert from 'node:assert/strict';
import test from 'node:test';
import {
  findYouTubeTrailer,
  formatDate,
  formatMediaItem,
  formatRating,
  formatRuntime,
  getImageUrl,
  getMediaTitle,
  getReleaseYear,
  truncateText,
} from './helpers.js';
import { buildDetailsPath, buildSearchPath, parseRoute } from './navigation.js';
import {
  STORAGE_KEYS,
  addToWatchlist,
  getAuthUser,
  getRegisteredAccounts,
  getWatchlist,
  isInWatchlist,
  registerDemoAccount,
  removeFromWatchlist,
  saveAuthUser,
} from './storage.js';
import {
  isValidMediaId,
  validateLoginForm,
  validateRegisterForm,
  validateSearchQuery,
} from './validation.js';

function createMemoryStorage() {
  const store = new Map();
  return {
    getItem(key) {
      return store.has(key) ? store.get(key) : null;
    },
    setItem(key, value) {
      store.set(key, String(value));
    },
    removeItem(key) {
      store.delete(key);
    },
  };
}

test('getImageUrl formats valid TMDB paths and handles missing values', () => {
  assert.equal(getImageUrl('/poster.jpg', 'w500'), 'https://image.tmdb.org/t/p/w500/poster.jpg');
  assert.equal(getImageUrl('backdrop.jpg', 'original'), 'https://image.tmdb.org/t/p/original/backdrop.jpg');
  assert.equal(getImageUrl(null), '');
  assert.equal(getImageUrl('   '), '');
});

test('movie data formatters handle complete and missing fields safely', () => {
  assert.equal(getMediaTitle({ title: 'Inception' }), 'Inception');
  assert.equal(getMediaTitle({ name: 'Breaking Bad' }), 'Breaking Bad');
  assert.equal(getMediaTitle(null), 'Untitled');

  assert.equal(getReleaseYear({ release_date: '2010-07-16' }), '2010');
  assert.equal(getReleaseYear({ first_air_date: '2008-01-20' }), '2008');
  assert.equal(getReleaseYear({}), 'N/A');

  assert.equal(formatRating(8.432), '8.4');
  assert.equal(formatRating(0), 'NR');
  assert.equal(formatRating(undefined), 'NR');

  assert.equal(formatRuntime(148), '2h 28m');
  assert.equal(formatRuntime(45), '45m');
  assert.equal(formatRuntime(120), '2h');
  assert.equal(formatRuntime(null), 'N/A');

  assert.equal(formatDate(''), 'TBA');
  assert.match(formatDate('2024-03-01'), /Mar 1, 2024/);

  assert.equal(truncateText('Short text', 50), 'Short text');
  assert.equal(truncateText('Hello wonderful world', 10), 'Hello wond...');
});

test('formatMediaItem normalizes movie and TV records cleanly', () => {
  assert.equal(formatMediaItem(null), null);

  const movie = formatMediaItem({
    id: 550,
    title: 'Fight Club',
    release_date: '1999-10-15',
    vote_average: 8.4,
  });
  assert.equal(movie.title, 'Fight Club');
  assert.equal(movie.media_type, 'movie');

  const tv = formatMediaItem({
    id: 1396,
    name: 'Breaking Bad',
    first_air_date: '2008-01-20',
  });
  assert.equal(tv.title, 'Breaking Bad');
  assert.equal(tv.media_type, 'tv');
});

test('findYouTubeTrailer prioritizes official YouTube trailers and ignores others', () => {
  assert.equal(findYouTubeTrailer([]), null);
  assert.equal(
    findYouTubeTrailer([{ site: 'Vimeo', type: 'Trailer', key: '123' }]),
    null
  );

  const selected = findYouTubeTrailer([
    { site: 'YouTube', type: 'Teaser', official: true, key: 'teaser1' },
    { site: 'YouTube', type: 'Trailer', official: false, key: 'unofficial1' },
    { site: 'YouTube', type: 'Trailer', official: true, key: 'official1' },
  ]);
  assert.equal(selected.key, 'official1');
});

test('watchlist storage adds, prevents duplicates, and removes items', () => {
  const storage = createMemoryStorage();
  const movie = { id: 10, title: 'Dune', media_type: 'movie', vote_average: 8.0 };
  const tvShow = { id: 10, name: 'Dark', media_type: 'tv', vote_average: 8.8 };

  assert.deepEqual(getWatchlist(storage), []);

  const firstAdd = addToWatchlist(movie, storage);
  assert.equal(firstAdd.added, true);
  assert.equal(firstAdd.list.length, 1);

  const duplicateAdd = addToWatchlist(movie, storage);
  assert.equal(duplicateAdd.added, false);
  assert.equal(duplicateAdd.list.length, 1);

  const tvAdd = addToWatchlist(tvShow, storage);
  assert.equal(tvAdd.added, true);
  assert.equal(tvAdd.list.length, 2);

  assert.equal(isInWatchlist(10, 'movie', tvAdd.list), true);
  assert.equal(isInWatchlist(10, 'tv', tvAdd.list), true);

  const afterRemove = removeFromWatchlist(10, 'movie', storage);
  assert.equal(afterRemove.length, 1);
  assert.equal(afterRemove[0].media_type, 'tv');
});

test('demo auth storage never persists passwords', () => {
  const storage = createMemoryStorage();
  saveAuthUser(
    { name: 'Aarav', email: 'AARAV@Example.com', password: 'secret-password', rememberMe: true },
    storage
  );
  registerDemoAccount(
    { name: 'Aarav', email: 'AARAV@Example.com', password: 'secret-password' },
    storage
  );

  const rawUser = storage.getItem(STORAGE_KEYS.AUTH_USER);
  const rawAccounts = storage.getItem(STORAGE_KEYS.REGISTERED_ACCOUNTS);
  assert.equal(rawUser.includes('secret-password'), false);
  assert.equal(rawAccounts.includes('secret-password'), false);
  assert.equal(getAuthUser(storage).email, 'aarav@example.com');
  assert.equal(getRegisteredAccounts(storage).length, 1);
});

test('search query and form validation helpers reject invalid inputs', () => {
  assert.equal(validateSearchQuery('   ').isValid, false);
  assert.deepEqual(validateSearchQuery('  Interstellar  '), {
    isValid: true,
    value: 'Interstellar',
    error: '',
  });

  const badLogin = validateLoginForm({ email: 'not-an-email', password: '123' });
  assert.equal(badLogin.isValid, false);
  assert.ok(badLogin.errors.email);
  assert.ok(badLogin.errors.password);

  assert.equal(
    validateLoginForm({ email: 'user@movieshub.dev', password: 'password123' }).isValid,
    true
  );

  const mismatchReg = validateRegisterForm({
    name: 'Riya',
    email: 'riya@example.com',
    password: 'password123',
    confirmPassword: 'differentPassword',
  });
  assert.equal(mismatchReg.isValid, false);
  assert.ok(mismatchReg.errors.confirmPassword);

  assert.equal(isValidMediaId('550'), true);
  assert.equal(isValidMediaId(-4), false);
  assert.equal(isValidMediaId('abc'), false);
});

test('route parsing and path builders handle all app paths', () => {
  assert.equal(parseRoute('/').page, 'home');
  assert.equal(parseRoute('/movies', '?category=top_rated').category, 'top_rated');
  assert.equal(parseRoute('/search', '?q=batman').query, 'batman');
  assert.deepEqual(parseRoute('/movie/550'), {
    page: 'details',
    mediaType: 'movie',
    id: '550',
    path: '/movie/550',
  });
  assert.deepEqual(parseRoute('/tv/1396'), {
    page: 'details',
    mediaType: 'tv',
    id: '1396',
    path: '/tv/1396',
  });
  assert.equal(parseRoute('/does-not-exist').page, 'not-found');
  assert.equal(buildDetailsPath(550, 'movie'), '/movie/550');
  assert.equal(buildDetailsPath(1396, 'tv'), '/tv/1396');
  assert.equal(buildSearchPath('  Star Wars '), '/search?q=Star%20Wars');
});
