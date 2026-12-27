import { findYouTubeTrailer } from '../utils/helpers.js';

export default function Trailer({ videos = [], title = 'Movie' }) {
  const trailer = findYouTubeTrailer(videos);

  if (!trailer) {
    return (
      <div className="mh-trailer-empty">
        <p className="mb-0 fw-medium">Trailer not available.</p>
      </div>
    );
  }

  const embedUrl = `https://www.youtube.com/embed/${encodeURIComponent(trailer.key)}?rel=0`;

  return (
    <div className="mh-trailer-frame">
      <iframe
        className="mh-trailer-iframe"
        src={embedUrl}
        title={`${title} — ${trailer.name || 'Trailer'}`}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        loading="lazy"
      />
    </div>
  );
}
