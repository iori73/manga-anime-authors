import { useState, useMemo } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { getTranslation } from '../utils/translations';

const DECADES = ['1920s', '1930s', '1940s', '1950s', '1960s', '1970s', '1980s', '1990s', '2000s', '2010s', '2020s'];

export default function FilterPanel({ filters, onFilterChange }) {
  const { language } = useLanguage();
  
  const CATEGORIES = useMemo(() => {
    if (language === 'ja') {
      return ['すべて', '漫画家', 'アニメ監督'];
    } else {
      return ['All', '漫画家', 'アニメ監督']; // Keep Japanese category names for filtering
    }
  }, [language]);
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
    if (filters.birthDecades.length === 0) return getTranslation('allDecades', language);
    if (filters.birthDecades.length === DECADES.length) return getTranslation('allDecades', language);
    if (filters.birthDecades.length <= 2) return filters.birthDecades.join(', ');
    return getTranslation('decadesSelected', language, filters.birthDecades.length);
  };

  const getCategoryLabel = (category) => {
    if (language === 'ja') {
      return category;
    }
    // Map Japanese categories to English labels
    if (category === 'すべて') return getTranslation('all', language);
    if (category === '漫画家') return getTranslation('manga', language);
    if (category === 'アニメ監督') return getTranslation('anime', language);
    return category;
  };

  return (
    <div className="filter-panel">
      <h3 className="filter-title">{getTranslation('filter', language)}</h3>
      
      <div className="filter-section">
        <label className="filter-label">{getTranslation('category', language)}</label>
        <div className="category-buttons">
          {CATEGORIES.map(category => (
            <button
              key={category}
              className={`category-btn ${filters.category === category ? 'active' : ''}`}
              onClick={() => handleCategoryChange(category)}
            >
              {getCategoryLabel(category)}
            </button>
          ))}
        </div>
      </div>

      <div className="filter-section">
        <label className="filter-label">{getTranslation('birthDecade', language)}</label>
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
                <button onClick={handleSelectAllDecades}>{getTranslation('selectAll', language)}</button>
                <button onClick={handleClearDecades}>{getTranslation('clear', language)}</button>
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
        <label className="filter-label">{getTranslation('search', language)}</label>
        <input
          type="text"
          className="search-input"
          placeholder={getTranslation('searchPlaceholder', language)}
          value={filters.searchQuery}
          onChange={(e) => onFilterChange({ ...filters, searchQuery: e.target.value })}
        />
      </div>

      <div className="legend">
        <h4 className="legend-title">{getTranslation('legend', language)}</h4>
        <div className="legend-item">
          <span className="legend-circle manga"></span>
          <span>{getTranslation('manga', language)}</span>
        </div>
        <div className="legend-item">
          <span className="legend-circle anime"></span>
          <span>{getTranslation('anime', language)}</span>
        </div>
      </div>
    </div>
  );
}

