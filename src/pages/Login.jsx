import { useState } from 'react';
import { useAppContext } from '../context/AppContext.jsx';
import { validateLoginForm } from '../utils/validation.js';

const AUTH_BACKDROP = '/src/assets/images/auth_cinema_backdrop_1798370216861.jpg';

export default function Login() {
  const { navigate, login, authNotice, setAuthNotice } = useAppContext();
  const [formValues, setFormValues] = useState({
    email: '',
    password: '',
    rememberMe: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});

  function handleChange(event) {
    const { name, value, type, checked } = event.target;
    setFormValues((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    const validation = validateLoginForm(formValues);

    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    login({
      email: formValues.email,
      rememberMe: formValues.rememberMe,
    });
  }

  function handleGoRegister(event) {
    event.preventDefault();
    setAuthNotice('');
    navigate('/register');
  }

  return (
    <div className="mh-auth-page">
      <img src={AUTH_BACKDROP} alt="" className="mh-auth-bg" aria-hidden="true" />
      <div className="mh-auth-overlay" aria-hidden="true" />

      <header className="mh-auth-header">
        <div className="container-xl">
          <a
            href="/login"
            className="mh-brand"
            onClick={(event) => event.preventDefault()}
          >
            Movies<span className="mh-brand-accent">Hub</span>
          </a>
        </div>
      </header>

      <main className="mh-auth-content">
        <div className="mh-auth-card">
          <h1 className="mh-auth-title">Sign In</h1>
          <p className="mh-auth-subtitle">
            Continue to discover movies, TV shows, and your personal watchlist.
          </p>

          {authNotice ? (
            <div className="mh-status-message mb-3" role="status">
              {authNotice}
            </div>
          ) : null}

          <form onSubmit={handleSubmit} noValidate>
            <div className="mb-3">
              <label htmlFor="login-email" className="mh-label">
                Email address
              </label>
              <input
                id="login-email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                className={`mh-input ${errors.email ? 'is-invalid' : ''}`}
                value={formValues.email}
                onChange={handleChange}
                aria-invalid={errors.email ? 'true' : 'false'}
              />
              {errors.email ? (
                <p className="mh-field-error" role="alert">
                  {errors.email}
                </p>
              ) : null}
            </div>

            <div className="mb-3">
              <label htmlFor="login-password" className="mh-label">
                Password
              </label>
              <div className="mh-password-wrap">
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  className={`mh-input mh-password-input ${errors.password ? 'is-invalid' : ''}`}
                  value={formValues.password}
                  onChange={handleChange}
                  aria-invalid={errors.password ? 'true' : 'false'}
                />
                <button
                  type="button"
                  className="mh-password-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
              {errors.password ? (
                <p className="mh-field-error" role="alert">
                  {errors.password}
                </p>
              ) : null}
            </div>

            <div className="form-check mb-4">
              <input
                id="login-remember"
                name="rememberMe"
                type="checkbox"
                className="form-check-input mh-checkbox"
                checked={formValues.rememberMe}
                onChange={handleChange}
              />
              <label htmlFor="login-remember" className="form-check-label mh-muted-text small">
                Remember me on this browser
              </label>
            </div>

            <button type="submit" className="mh-btn mh-btn-primary w-100">
              Sign In
            </button>
          </form>

          <p className="mh-auth-switch">
            New to MoviesHub?{' '}
            <a href="/register" className="mh-auth-link" onClick={handleGoRegister}>
              Create an account
            </a>
          </p>
        </div>
      </main>
    </div>
  );
}
