import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ApiError,
  fetchFromTMDB,
  fetchMovieCredits,
  fetchMovieDetails,
  fetchMovieVideos,
  fetchMoviesByCategory,
  fetchPopularTVShows,
  fetchTrendingMovies,
  searchMovies,
  searchMultiMedia,
} from './movieApi.js';

function createMockFetch(status, payload, shouldReject = false) {
  const calls = [];
  const fetchImpl = async (url) => {
    calls.push(url);
    if (shouldReject) {
      throw new TypeError('Failed to fetch');
    }
    return {
      ok: status >= 200 && status < 300,
      status,
      async json() {
        return payload;
      },
    };
  };
  return { fetchImpl, calls };
}

test('fetchFromTMDB rejects missing or placeholder API keys', async () => {
  const { fetchImpl } = createMockFetch(200, { results: [] });

  await assert.rejects(
    () => fetchFromTMDB('/trending/movie/week', {}, { apiKey: '', fetchImpl }),
    (error) => error instanceof ApiError && error.code === 'MISSING_API_KEY'
  );

  await assert.rejects(
    () =>
      fetchFromTMDB('/trending/movie/week', {}, {
        apiKey: 'your_tmdb_api_key_here',
        fetchImpl,
      }),
    (error) => error instanceof ApiError && error.code === 'MISSING_API_KEY'
  );
});

test('fetchTrendingMovies and category endpoints return results arrays', async () => {
  const mockData = { results: [{ id: 1, title: 'Sample Film' }] };
  const { fetchImpl, calls } = createMockFetch(200, mockData);

  const trending = await fetchTrendingMovies({ apiKey: 'test-key', fetchImpl });
  assert.equal(trending.length, 1);
  assert.match(calls[0], /\/trending\/movie\/week\?/);

  const topRated = await fetchMoviesByCategory('top_rated', { apiKey: 'test-key', fetchImpl });
  assert.equal(topRated[0].title, 'Sample Film');
  assert.match(calls[1], /\/movie\/top_rated\?/);

  const tv = await fetchPopularTVShows({ apiKey: 'test-key', fetchImpl });
  assert.equal(tv.length, 1);
  assert.match(calls[2], /\/tv\/popular\?/);
});

test('API error handling maps 401, 404, 429, and network failures', async () => {
  const unauthorized = createMockFetch(401, { status_message: 'Invalid API key' });
  await assert.rejects(
    () => fetchTrendingMovies({ apiKey: 'bad-key', fetchImpl: unauthorized.fetchImpl }),
    (error) => error.code === 'INVALID_API_KEY' && error.status === 401
  );

  const notFound = createMockFetch(404, { status_message: 'Not found' });
  await assert.rejects(
    () => fetchMovieDetails(999999, { apiKey: 'test-key', fetchImpl: notFound.fetchImpl }),
    (error) => error.code === 'NOT_FOUND' && error.status === 404
  );

  const rateLimited = createMockFetch(429, { status_message: 'Rate limit exceeded' });
  await assert.rejects(
    () => fetchTrendingMovies({ apiKey: 'test-key', fetchImpl: rateLimited.fetchImpl }),
    (error) => error.code === 'RATE_LIMITED' && error.status === 429
  );

  const networkError = createMockFetch(0, null, true);
  await assert.rejects(
    () => fetchTrendingMovies({ apiKey: 'test-key', fetchImpl: networkError.fetchImpl }),
    (error) => error.code === 'NETWORK_ERROR'
  );
});

test('invalid movie IDs and unexpected payloads are handled cleanly', async () => {
  const { fetchImpl } = createMockFetch(200, { results: [] });

  await assert.rejects(
    () => fetchMovieDetails('not-a-number', { apiKey: 'test-key', fetchImpl }),
    (error) => error.code === 'INVALID_ID'
  );

  await assert.rejects(
    () => fetchMovieCredits(0, { apiKey: 'test-key', fetchImpl }),
    (error) => error.code === 'INVALID_ID'
  );

  await assert.rejects(
    () => fetchMovieVideos(-5, { apiKey: 'test-key', fetchImpl }),
    (error) => error.code === 'INVALID_ID'
  );

  const badJson = createMockFetch(200, null);
  await assert.rejects(
    () => fetchFromTMDB('/movie/popular', {}, { apiKey: 'test-key', fetchImpl: badJson.fetchImpl }),
    (error) => error.code === 'INVALID_RESPONSE'
  );
});

test('search endpoints handle empty queries and combine movie and TV results', async () => {
  const fetchImpl = async (url) => {
    if (url.includes('/search/movie')) {
      return {
        ok: true,
        status: 200,
        async json() {
          return { results: [{ id: 1, title: 'Star Movie', popularity: 50 }] };
        },
      };
    }
    return {
      ok: true,
      status: 200,
      async json() {
        return { results: [{ id: 2, name: 'Star Series', popularity: 80 }] };
      },
    };
  };

  assert.deepEqual(await searchMovies('   ', { apiKey: 'test-key', fetchImpl }), []);

  const combined = await searchMultiMedia('Star', { apiKey: 'test-key', fetchImpl });
  assert.equal(combined.length, 2);
  assert.equal(combined[0].media_type, 'tv');
  assert.equal(combined[1].media_type, 'movie');
});
