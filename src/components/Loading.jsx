export default function Loading({ message = 'Loading...' }) {
  return (
    <div className="mh-loading-wrap" role="status" aria-live="polite">
      <div className="spinner-border mh-spinner" aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}
