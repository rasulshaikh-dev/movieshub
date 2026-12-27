import { useState } from 'react';
import { useAppContext } from '../context/AppContext.jsx';
import { validateRegisterForm } from '../utils/validation.js';

const AUTH_BACKDROP = '/src/assets/images/auth_cinema_backdrop_1798370216861.jpg';

export default function Register() {
  const { navigate, register } = useAppContext();
  const [formValues, setFormValues] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});

  function handleChange(event) {
    const { name, value } = event.target;
    setFormValues((prev) => ({ ...prev, [name]: value }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    const validation = validateRegisterForm(formValues);

    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    register({
      name: formValues.name,
      email: formValues.email,
    });
  }

  function handleGoLogin(event) {
    event.preventDefault();
    navigate('/login');
  }

  return (
    <div className="mh-auth-page">
      <img src={AUTH_BACKDROP} alt="" className="mh-auth-bg" aria-hidden="true" />
      <div className="mh-auth-overlay" aria-hidden="true" />

      <header className="mh-auth-header">
        <div className="container-xl">
          <a href="/login" className="mh-brand" onClick={handleGoLogin}>
            Movies<span className="mh-brand-accent">Hub</span>
          </a>
        </div>
      </header>

      <main className="mh-auth-content">
        <div className="mh-auth-card">
          <h1 className="mh-auth-title">Create Account</h1>
          <p className="mh-auth-subtitle">
            Set up a demo profile to explore MoviesHub.
          </p>

          <form onSubmit={handleSubmit} noValidate>
            <div className="mb-3">
              <label htmlFor="register-name" className="mh-label">
                Full name
              </label>
              <input
                id="register-name"
                name="name"
                type="text"
                autoComplete="name"
                placeholder="Enter your name"
                className={`mh-input ${errors.name ? 'is-invalid' : ''}`}
                value={formValues.name}
                onChange={handleChange}
                aria-invalid={errors.name ? 'true' : 'false'}
              />
              {errors.name ? (
                <p className="mh-field-error" role="alert">
                  {errors.name}
                </p>
              ) : null}
            </div>

            <div className="mb-3">
              <label htmlFor="register-email" className="mh-label">
                Email address
              </label>
              <input
                id="register-email"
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
              <label htmlFor="register-password" className="mh-label">
                Password
              </label>
              <div className="mh-password-wrap">
                <input
                  id="register-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Minimum 6 characters"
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

            <div className="mb-4">
              <label htmlFor="register-confirm-password" className="mh-label">
                Confirm password
              </label>
              <input
                id="register-confirm-password"
                name="confirmPassword"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Re-enter your password"
                className={`mh-input ${errors.confirmPassword ? 'is-invalid' : ''}`}
                value={formValues.confirmPassword}
                onChange={handleChange}
                aria-invalid={errors.confirmPassword ? 'true' : 'false'}
              />
              {errors.confirmPassword ? (
                <p className="mh-field-error" role="alert">
                  {errors.confirmPassword}
                </p>
              ) : null}
            </div>

            <button type="submit" className="mh-btn mh-btn-primary w-100">
              Create Demo Account
            </button>
          </form>

          <p className="mh-auth-switch">
            Already have an account?{' '}
            <a href="/login" className="mh-auth-link" onClick={handleGoLogin}>
              Sign in
            </a>
          </p>
        </div>
      </main>
    </div>
  );
}
