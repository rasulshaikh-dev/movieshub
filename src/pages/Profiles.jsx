import ProfileCard from '../components/ProfileCard.jsx';
import { useAppContext } from '../context/AppContext.jsx';
import { EXAMPLE_PROFILES } from '../utils/helpers.js';

export default function Profiles() {
  const { user, selectProfile, logout } = useAppContext();

  return (
    <div className="mh-profiles-page">
      <header className="mh-auth-header">
        <div className="container-xl d-flex align-items-center justify-content-between gap-3">
          <span className="mh-brand">
            Movies<span className="mh-brand-accent">Hub</span>
          </span>
          <button type="button" className="mh-btn mh-btn-outline mh-btn-sm" onClick={logout}>
            Sign Out
          </button>
        </div>
      </header>

      <main className="mh-profiles-body">
        <div className="container-lg text-center">
          <h1 className="mh-profiles-title">Who is watching?</h1>
          <p className="mh-profiles-subtitle">
            {user ? `Signed in as ${user.email}. ` : ''}Choose one of the example profiles to
            continue to MoviesHub.
          </p>

          <div className="row g-4 justify-content-center">
            {EXAMPLE_PROFILES.map((profile) => (
              <div className="col-6 col-md-4 col-lg-3" key={profile.id}>
                <ProfileCard profile={profile} onSelect={selectProfile} />
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
