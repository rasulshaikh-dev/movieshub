import { isValidMediaId } from '../utils/validation.js';

export const TMDB_BASE_URL = 'https://api.themoviedb.org/3';

export class ApiError extends Error {
  constructor(message, code = 'API_ERROR', status = 0) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
  }
}

export function getApiKey() {
  if (typeof import.meta !== 'undefined' && import.meta.env) {
    return (import.meta.env.VITE_TMDB_API_KEY || '').trim();
  }
  return '';
}

function isPlaceholderKey(apiKey) {
  return !apiKey || apiKey === 'your_tmdb_api_key_here';
}

export function createFriendlyError(status, payload) {
  const serverMessage = payload && typeof payload.status_message === 'string'
    ? payload.status_message
    : '';

  if (status === 401) {
    return new ApiError(
      'Your TMDB API key appears to be invalid. Check VITE_TMDB_API_KEY in your .env file and try again.',
      'INVALID_API_KEY',
      401
    );
  }

  if (status === 404) {
    return new ApiError(
      'The requested movie or TV show could not be found on TMDB.',
      'NOT_FOUND',
      404
    );
  }

  if (status === 429) {
    return new ApiError(
      'Too many requests were sent to TMDB. Please wait a moment and try again.',
      'RATE_LIMITED',
      429
    );
  }

  return new ApiError(
    serverMessage || `TMDB returned an unexpected error (status ${status}). Please try again.`,
    'HTTP_ERROR',
    status
  );
}

export async function fetchFromTMDB(endpoint, params = {}, options = {}) {
  const apiKey = options.apiKey !== undefined ? String(options.apiKey).trim() : getApiKey();
  const fetchImpl = options.fetchImpl || globalThis.fetch;

  if (isPlaceholderKey(apiKey)) {
    throw new ApiError(
      'TMDB API key is missing. Add VITE_TMDB_API_KEY to a local .env file and restart the development server.',
      'MISSING_API_KEY',
      0
    );
  }

  if (typeof fetchImpl !== 'function') {
    throw new ApiError(
      'Network requests are unavailable in this environment.',
      'NETWORK_ERROR',
      0
    );
  }

  const queryParams = new URLSearchParams({
    api_key: apiKey,
    language: 'en-US',
    ...params,
  });

  const url = `${TMDB_BASE_URL}${endpoint}?${queryParams.toString()}`;

  let response;
  try {
    response = await fetchImpl(url, { signal: options.signal });
  } catch (error) {
    if (error && error.name === 'AbortError') {
      throw error;
    }
    throw new ApiError(
      'Unable to reach TMDB right now. Please check your internet connection and try again.',
      'NETWORK_ERROR',
      0
    );
  }

  if (!response) {
    throw new ApiError(
      'Received an empty response from the network request.',
      'INVALID_RESPONSE',
      0
    );
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    throw createFriendlyError(response.status, data);
  }

  if (!data || typeof data !== 'object') {
    throw new ApiError(
      'TMDB returned an unexpected response format. Please try again later.',
      'INVALID_RESPONSE',
      response.status
    );
  }

  return data;
}

function getResultsArray(data) {
  return Array.isArray(data.results) ? data.results : [];
}

function assertValidId(id, label = 'title') {
  if (!isValidMediaId(id)) {
    throw new ApiError(`Invalid ${label} ID provided.`, 'INVALID_ID', 400);
  }
}

export async function fetchTrendingMovies(options = {}) {
  const data = await fetchFromTMDB('/trending/movie/week', {}, options);
  return getResultsArray(data);
}

const MOVIE_CATEGORY_ENDPOINTS = {
  popular: '/movie/popular',
  top_rated: '/movie/top_rated',
  upcoming: '/movie/upcoming',
  now_playing: '/movie/now_playing',
};

export async function fetchMoviesByCategory(category = 'popular', options = {}) {
  const endpoint = MOVIE_CATEGORY_ENDPOINTS[category] || MOVIE_CATEGORY_ENDPOINTS.popular;
  const page = options.page ? String(options.page) : '1';
  const data = await fetchFromTMDB(endpoint, { page }, options);
  return getResultsArray(data);
}

export function fetchPopularMovies(options = {}) {
  return fetchMoviesByCategory('popular', options);
}

export function fetchTopRatedMovies(options = {}) {
  return fetchMoviesByCategory('top_rated', options);
}

export function fetchUpcomingMovies(options = {}) {
  return fetchMoviesByCategory('upcoming', options);
}

export function fetchNowPlayingMovies(options = {}) {
  return fetchMoviesByCategory('now_playing', options);
}

export async function fetchPopularTVShows(options = {}) {
  const page = options.page ? String(options.page) : '1';
  const data = await fetchFromTMDB('/tv/popular', { page }, options);
  return getResultsArray(data);
}

export async function fetchMovieDetails(id, options = {}) {
  assertValidId(id, 'movie');
  return fetchFromTMDB(`/movie/${Number(id)}`, {}, options);
}

export async function fetchMovieCredits(id, options = {}) {
  assertValidId(id, 'movie');
  const data = await fetchFromTMDB(`/movie/${Number(id)}/credits`, {}, options);
  return {
    cast: Array.isArray(data.cast) ? data.cast : [],
    crew: Array.isArray(data.crew) ? data.crew : [],
  };
}

export async function fetchMovieVideos(id, options = {}) {
  assertValidId(id, 'movie');
  const data = await fetchFromTMDB(`/movie/${Number(id)}/videos`, {}, options);
  return getResultsArray(data);
}

export async function fetchTVDetails(id, options = {}) {
  assertValidId(id, 'TV show');
  return fetchFromTMDB(`/tv/${Number(id)}`, {}, options);
}

export async function fetchTVCredits(id, options = {}) {
  assertValidId(id, 'TV show');
  const data = await fetchFromTMDB(`/tv/${Number(id)}/credits`, {}, options);
  return {
    cast: Array.isArray(data.cast) ? data.cast : [],
    crew: Array.isArray(data.crew) ? data.crew : [],
  };
}

export async function fetchTVVideos(id, options = {}) {
  assertValidId(id, 'TV show');
  const data = await fetchFromTMDB(`/tv/${Number(id)}/videos`, {}, options);
  return getResultsArray(data);
}

export async function searchMovies(query, options = {}) {
  const trimmed = typeof query === 'string' ? query.trim() : '';
  if (!trimmed) {
    return [];
  }
  const data = await fetchFromTMDB('/search/movie', { query: trimmed, include_adult: 'false' }, options);
  return getResultsArray(data).map((item) => ({ ...item, media_type: 'movie' }));
}

export async function searchTVShows(query, options = {}) {
  const trimmed = typeof query === 'string' ? query.trim() : '';
  if (!trimmed) {
    return [];
  }
  const data = await fetchFromTMDB('/search/tv', { query: trimmed, include_adult: 'false' }, options);
  return getResultsArray(data).map((item) => ({ ...item, media_type: 'tv' }));
}

export async function searchMultiMedia(query, options = {}) {
  const trimmed = typeof query === 'string' ? query.trim() : '';
  if (!trimmed) {
    return [];
  }

  const [movies, tvShows] = await Promise.all([
    searchMovies(trimmed, options),
    searchTVShows(trimmed, options),
  ]);

  return [...movies, ...tvShows].sort(
    (a, b) => (b.popularity || 0) - (a.popularity || 0)
  );
}
