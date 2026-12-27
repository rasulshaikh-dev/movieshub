export default function ErrorMessage({
  title = 'Something went wrong',
  message = 'Unable to load content right now. Please try again.',
  errorCode = '',
  onRetry,
}) {
  const isMissingKey = errorCode === 'MISSING_API_KEY' || errorCode === 'INVALID_API_KEY';

  return (
    <div className="mh-state-panel" role="alert">
      <div className="mh-state-icon" aria-hidden="true">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <circle cx="12" cy="16" r="0.6" fill="currentColor" />
        </svg>
      </div>

      <h2 className="mh-state-title">{title}</h2>
      <p className="mh-state-text">{message}</p>

      {isMissingKey ? (
        <div className="mh-demo-banner text-start mb-4">
          <strong className="text-light d-block mb-1">Local TMDB setup</strong>
          Create a <code className="mh-code-inline">.env</code> file at the project root with{' '}
          <code className="mh-code-inline">VITE_TMDB_API_KEY=your_tmdb_api_key_here</code>, then
          restart the dev server. Because Vite sends <code className="mh-code-inline">VITE_*</code>{' '}
          variables to the browser, this key is not a secret.
        </div>
      ) : null}

      {onRetry ? (
        <button type="button" className="mh-btn mh-btn-primary" onClick={onRetry}>
          Try Again
        </button>
      ) : null}
    </div>
  );
}
