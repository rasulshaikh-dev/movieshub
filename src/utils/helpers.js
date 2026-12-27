export const TMDB_IMAGE_BASE_URL = 'https://image.tmdb.org/t/p';

export const EXAMPLE_PROFILES = [
  {
    id: 'cinema-lover',
    name: 'Aarav',
    label: 'Example profile · Cinema Lover',
    avatar: '/src/assets/images/profile_cinema_lover_1798370218596.jpg',
    favoriteGenre: 'Drama & Classics',
  },
  {
    id: 'weekend-viewer',
    name: 'Maya',
    label: 'Example profile · Weekend Picks',
    avatar: '/src/assets/images/profile_weekend_viewer_1798370219099.jpg',
    favoriteGenre: 'Comedy & Action',
  },
  {
    id: 'sci-fi-fan',
    name: 'Rohan',
    label: 'Example profile · Sci-Fi Explorer',
    avatar: '/src/assets/images/profile_sci_fi_fan_1798370220004.jpg',
    favoriteGenre: 'Sci-Fi & Thriller',
  },
  {
    id: 'family-night',
    name: 'Family',
    label: 'Example profile · Family Night',
    avatar: '/src/assets/images/profile_family_night_1798370220802.jpg',
    favoriteGenre: 'Animation & Adventure',
  },
];

export function getImageUrl(imagePath, size = 'w500') {
  if (!imagePath || typeof imagePath !== 'string') {
    return '';
  }

  const trimmedPath = imagePath.trim();
  if (!trimmedPath) {
    return '';
  }

  const normalizedPath = trimmedPath.startsWith('/') ? trimmedPath : `/${trimmedPath}`;
  return `${TMDB_IMAGE_BASE_URL}/${size}${normalizedPath}`;
}

export function getMediaTitle(item) {
  if (!item || typeof item !== 'object') {
    return 'Untitled';
  }
  return item.title || item.name || item.original_title || item.original_name || 'Untitled';
}

export function getReleaseDate(item) {
  if (!item || typeof item !== 'object') {
    return '';
  }
  return item.release_date || item.first_air_date || '';
}

export function getReleaseYear(item) {
  const rawDate = getReleaseDate(item);
  if (!rawDate || typeof rawDate !== 'string') {
    return 'N/A';
  }
  const year = rawDate.slice(0, 4);
  return /^\d{4}$/.test(year) ? year : 'N/A';
}

export function formatRating(voteAverage) {
  if (typeof voteAverage !== 'number' || Number.isNaN(voteAverage) || voteAverage <= 0) {
    return 'NR';
  }
  return voteAverage.toFixed(1);
}

export function formatRuntime(minutes) {
  if (typeof minutes !== 'number' || Number.isNaN(minutes) || minutes <= 0) {
    return 'N/A';
  }

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  if (hours === 0) {
    return `${remainingMinutes}m`;
  }
  if (remainingMinutes === 0) {
    return `${hours}h`;
  }
  return `${hours}h ${remainingMinutes}m`;
}

export function formatDate(dateString) {
  if (!dateString || typeof dateString !== 'string') {
    return 'TBA';
  }

  const parts = dateString.split('-');
  if (parts.length !== 3) {
    return dateString;
  }

  const date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  if (Number.isNaN(date.getTime())) {
    return 'TBA';
  }

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function truncateText(text, maxLength = 160) {
  if (!text || typeof text !== 'string') {
    return '';
  }

  const cleanText = text.trim();
  if (cleanText.length <= maxLength) {
    return cleanText;
  }

  return `${cleanText.slice(0, maxLength).trimEnd()}...`;
}

export function findYouTubeTrailer(videos) {
  if (!Array.isArray(videos) || videos.length === 0) {
    return null;
  }

  const youtubeVideos = videos.filter(
    (video) => video && video.site === 'YouTube' && typeof video.key === 'string' && video.key.trim() !== ''
  );

  if (youtubeVideos.length === 0) {
    return null;
  }

  const officialTrailer = youtubeVideos.find(
    (video) => video.type === 'Trailer' && video.official === true
  );
  if (officialTrailer) {
    return officialTrailer;
  }

  const anyTrailer = youtubeVideos.find((video) => video.type === 'Trailer');
  if (anyTrailer) {
    return anyTrailer;
  }

  const teaser = youtubeVideos.find((video) => video.type === 'Teaser');
  return teaser || youtubeVideos[0];
}

export function formatMediaItem(item, mediaTypeOverride) {
  if (!item || typeof item !== 'object') {
    return null;
  }

  const resolvedType = mediaTypeOverride || item.media_type || (item.first_air_date ? 'tv' : 'movie');

  return {
    id: item.id,
    title: getMediaTitle(item),
    overview: typeof item.overview === 'string' ? item.overview : '',
    poster_path: item.poster_path || null,
    backdrop_path: item.backdrop_path || null,
    release_date: getReleaseDate(item),
    vote_average: typeof item.vote_average === 'number' ? item.vote_average : 0,
    media_type: resolvedType === 'tv' ? 'tv' : 'movie',
  };
}
