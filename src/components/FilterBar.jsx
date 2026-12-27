export default function FilterBar({ options = [], activeValue, onSelect, label = 'Filter categories' }) {
  return (
    <div className="mh-filter-bar" role="tablist" aria-label={label}>
      {options.map((option) => {
        const isActive = activeValue === option.value;
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={isActive}
            className={`mh-filter-btn ${isActive ? 'is-active' : ''}`}
            onClick={() => onSelect(option.value)}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
