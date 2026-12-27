import { useEffect, useState } from 'react';
import { validateSearchQuery } from '../utils/validation.js';

export default function SearchBar({ initialQuery = '', onSearch, placeholder = 'Search movies or TV shows...' }) {
  const [inputValue, setInputValue] = useState(initialQuery);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    setInputValue(initialQuery);
  }, [initialQuery]);

  function handleSubmit(event) {
    event.preventDefault();
    const result = validateSearchQuery(inputValue);

    if (!result.isValid) {
      setErrorMessage(result.error);
      return;
    }

    setErrorMessage('');
    onSearch(result.value);
  }

  function handleChange(event) {
    setInputValue(event.target.value);
    if (errorMessage) {
      setErrorMessage('');
    }
  }

  return (
    <div>
      <form className="mh-search-form" onSubmit={handleSubmit} role="search" noValidate>
        <div className="mh-search-input-wrap">
          <label htmlFor="movieshub-search-input" className="visually-hidden">
            Search movies and TV shows
          </label>
          <span className="mh-search-icon" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="7" />
              <line x1="20" y1="20" x2="16.2" y2="16.2" />
            </svg>
          </span>
          <input
            id="movieshub-search-input"
            type="search"
            className={`mh-input mh-search-input ${errorMessage ? 'is-invalid' : ''}`}
            value={inputValue}
            onChange={handleChange}
            placeholder={placeholder}
            aria-invalid={errorMessage ? 'true' : 'false'}
          />
        </div>

        <button type="submit" className="mh-btn mh-btn-primary">
          Search
        </button>
      </form>

      {errorMessage ? (
        <p className="mh-field-error" role="alert">
          {errorMessage}
        </p>
      ) : null}
    </div>
  );
}
