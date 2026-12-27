import { useAppContext } from '../context/AppContext.jsx';

export default function NotFound() {
  const { navigate } = useAppContext();

  return (
    <div className="container-xl py-5">
      <div className="mh-state-panel">
        <p className="mh-notfound-code">404</p>
        <h1 className="mh-state-title">Page not found</h1>
        <p className="mh-state-text">
          The page you are looking for does not exist or may have been moved.
        </p>
        <button type="button" className="mh-btn mh-btn-primary" onClick={() => navigate('/')}>
          Back to Home
        </button>
      </div>
    </div>
  );
}
