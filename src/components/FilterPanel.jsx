import { useState } from 'react';

const DECADES = ['1920s', '1930s', '1940s', '1950s', '1960s', '1970s', '1980s', '1990s', '2000s', '2010s', '2020s'];
const CATEGORIES = ['すべて', '漫画家', 'アニメ監督'];

export default function FilterPanel({ filters, onFilterChange }) {
  const [showDecadeDropdown, setShowDecadeDropdown] = useState(false);

  const handleDecadeChange = (decade) => {
    const newDecades = filters.birthDecades.includes(decade)
      ? filters.birthDecades.filter(d => d !== decade)
      : [...filters.birthDecades, decade];
    onFilterChange({ ...filters, birthDecades: newDecades });
  };

  const handleCategoryChange = (category) => {
    onFilterChange({ ...filters, category });
  };

  const handleSelectAllDecades = () => {
    onFilterChange({ ...filters, birthDecades: [...DECADES] });
  };

  const handleClearDecades = () => {
    onFilterChange({ ...filters, birthDecades: [] });
  };

  const getSelectedDecadesLabel = () => {
    if (filters.birthDecades.length === 0) return 'すべての年代';
    if (filters.birthDecades.length === DECADES.length) return 'すべての年代';
    if (filters.birthDecades.length <= 2) return filters.birthDecades.join(', ');
    return `${filters.birthDecades.length}個の年代を選択`;
  };

  return (
    <div className="filter-panel">
      <h3 className="filter-title">フィルター</h3>
      
      <div className="filter-section">
        <label className="filter-label">カテゴリ</label>
        <div className="category-buttons">
          {CATEGORIES.map(category => (
            <button
              key={category}
              className={`category-btn ${filters.category === category ? 'active' : ''}`}
              onClick={() => handleCategoryChange(category)}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      <div className="filter-section">
        <label className="filter-label">生年（年代）</label>
        <div className="decade-dropdown-container">
          <button 
            className="decade-dropdown-btn"
            onClick={() => setShowDecadeDropdown(!showDecadeDropdown)}
          >
            <span>{getSelectedDecadesLabel()}</span>
            <span className="dropdown-arrow">{showDecadeDropdown ? '▲' : '▼'}</span>
          </button>
          
          {showDecadeDropdown && (
            <div className="decade-dropdown">
              <div className="decade-actions">
                <button onClick={handleSelectAllDecades}>すべて選択</button>
                <button onClick={handleClearDecades}>クリア</button>
              </div>
              <div className="decade-checkboxes">
                {DECADES.map(decade => (
                  <label key={decade} className="decade-checkbox">
                    <input
                      type="checkbox"
                      checked={filters.birthDecades.includes(decade) || filters.birthDecades.length === 0}
                      onChange={() => handleDecadeChange(decade)}
                    />
                    <span>{decade}</span>
                  </label>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="filter-section">
        <label className="filter-label">検索</label>
        <input
          type="text"
          className="search-input"
          placeholder="作家名・作品名で検索..."
          value={filters.searchQuery}
          onChange={(e) => onFilterChange({ ...filters, searchQuery: e.target.value })}
        />
      </div>

      <div className="legend">
        <h4 className="legend-title">凡例</h4>
        <div className="legend-item">
          <span className="legend-circle manga"></span>
          <span>漫画家</span>
        </div>
        <div className="legend-item">
          <span className="legend-circle anime"></span>
          <span>アニメ監督</span>
        </div>
      </div>
    </div>
  );
}

