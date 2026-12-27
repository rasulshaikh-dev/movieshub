export function parseRoute(pathname = '/', search = '') {
  const normalizedPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
  const params = new URLSearchParams(search || '');

  if (normalizedPath === '/login') {
    return { page: 'login', path: '/login' };
  }

  if (normalizedPath === '/register') {
    return { page: 'register', path: '/register' };
  }

  if (normalizedPath === '/profiles') {
    return { page: 'profiles', path: '/profiles' };
  }

  if (normalizedPath === '/' || normalizedPath === '/home') {
    return { page: 'home', path: '/' };
  }

  if (normalizedPath === '/movies') {
    const category = params.get('category') || 'popular';
    return { page: 'movies', path: '/movies', category };
  }

  if (normalizedPath === '/tv') {
    return { page: 'tv', path: '/tv' };
  }

  if (normalizedPath === '/my-list') {
    return { page: 'my-list', path: '/my-list' };
  }

  if (normalizedPath === '/search') {
    return { page: 'search', path: '/search', query: params.get('q') || '' };
  }

  const movieMatch = normalizedPath.match(/^\/movie\/([^/]+)$/);
  if (movieMatch) {
    return {
      page: 'details',
      mediaType: 'movie',
      id: movieMatch[1],
      path: normalizedPath,
    };
  }

  const tvMatch = normalizedPath.match(/^\/tv\/([^/]+)$/);
  if (tvMatch) {
    return {
      page: 'details',
      mediaType: 'tv',
      id: tvMatch[1],
      path: normalizedPath,
    };
  }

  return { page: 'not-found', path: normalizedPath };
}

export function buildDetailsPath(id, mediaType = 'movie') {
  const prefix = mediaType === 'tv' ? 'tv' : 'movie';
  return `/${prefix}/${encodeURIComponent(String(id))}`;
}

export function buildSearchPath(query = '') {
  const trimmed = query.trim();
  if (!trimmed) {
    return '/search';
  }
  return `/search?q=${encodeURIComponent(trimmed)}`;
}

export function navigateHistory(path, { replace = false } = {}) {
  if (typeof window === 'undefined' || !window.history) {
    return;
  }
  if (replace) {
    window.history.replaceState({}, '', path);
  } else {
    window.history.pushState({}, '', path);
  }
}
