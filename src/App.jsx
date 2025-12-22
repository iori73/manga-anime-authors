import { useState, useMemo, useEffect, useRef } from 'react';
import JapanMap from './components/JapanMap';
import FilterPanel from './components/FilterPanel';
import AuthorList from './components/AuthorList';
import AuthorCard from './components/AuthorCard';
import authorsData from './data/authors.json';
import { useLanguage } from './contexts/LanguageContext';
import { getTranslation } from './utils/translations';
import { translatePrefecture } from './utils/translationMaps';
import './App.css';
import { Analytics } from "@vercel/analytics/react"

function App() {
  const { language } = useLanguage();
  const [selectedAuthor, setSelectedAuthor] = useState(null);
  const [showStats, setShowStats] = useState(false);
  const scrollPositionRef = useRef({ x: 0, y: 0 });
  const [filters, setFilters] = useState({
    birthDecades: [],
    category: language === 'ja' ? 'すべて' : 'All',
    searchQuery: ''
  });

  const getDecadeFromYear = (year) => {
    const decade = Math.floor(year / 10) * 10;
    return `${decade}s`;
  };

  const filteredAuthors = useMemo(() => {
    return authorsData.filter(author => {
      // Category filter
      const allCategory = language === 'ja' ? 'すべて' : 'All';
      if (filters.category !== allCategory && author.category !== filters.category) {
        return false;
      }

      // Decade filter
      if (filters.birthDecades.length > 0) {
        const authorDecade = getDecadeFromYear(author.birthYear);
        if (!filters.birthDecades.includes(authorDecade)) {
          return false;
        }
      }

      // Search filter
      if (filters.searchQuery) {
        const query = filters.searchQuery.toLowerCase();
        const nameMatch = author.name.toLowerCase().includes(query) ||
                         author.nameRomaji.toLowerCase().includes(query) ||
                         (author.nameEn && author.nameEn.toLowerCase().includes(query));
        const workMatch = author.works.some(work => 
          work.title.toLowerCase().includes(query) ||
          work.titleRomaji.toLowerCase().includes(query) ||
          (work.titleEn && work.titleEn.toLowerCase().includes(query))
        );
        const prefectureMatch = author.prefecture.includes(filters.searchQuery) ||
                               translatePrefecture(author.prefecture, 'en').toLowerCase().includes(query);
        
        if (!nameMatch && !workMatch && !prefectureMatch) {
          return false;
        }
      }

      return true;
    });
  }, [filters, language]);

  const stats = useMemo(() => {
    const prefectureCounts = {};
    filteredAuthors.forEach(author => {
      prefectureCounts[author.prefecture] = (prefectureCounts[author.prefecture] || 0) + 1;
    });
    
    const topPrefectures = Object.entries(prefectureCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    return {
      total: filteredAuthors.length,
      manga: filteredAuthors.filter(a => a.category === '漫画家').length,
      anime: filteredAuthors.filter(a => a.category === 'アニメ監督').length,
      topPrefectures
    };
  }, [filteredAuthors]);

  // Update category filter when language changes
  useEffect(() => {
    if (filters.category === 'すべて' || filters.category === 'All') {
      setFilters(prev => ({
        ...prev,
        category: language === 'ja' ? 'すべて' : 'All'
      }));
    }
  }, [language]);

  // Cleanup: restore body scroll when component unmounts
  useEffect(() => {
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  // Save scroll position when opening author card
  const handleAuthorSelect = (author) => {
    scrollPositionRef.current = {
      x: window.scrollX || window.pageXOffset,
      y: window.scrollY || window.pageYOffset
    };
    // Prevent body scroll when bottom sheet is open
    document.body.style.overflow = 'hidden';
    setSelectedAuthor(author);
  };

  // Restore scroll position when closing author card
  const handleAuthorClose = () => {
    setSelectedAuthor(null);
    // Re-enable body scroll
    document.body.style.overflow = '';
    // Use requestAnimationFrame to ensure DOM has updated
    requestAnimationFrame(() => {
      window.scrollTo({
        top: scrollPositionRef.current.y,
        left: scrollPositionRef.current.x,
        behavior: 'auto' // Instant scroll, not smooth
      });
    });
  };

  return (
    <div className="app">
      <header className="header">
        <LanguageToggle />
        <h1 className="title">{getTranslation('title', language)}</h1>
        <p className="subtitle">
          {getTranslation('subtitle', language)}
        </p>
      </header>

      <div className="main-content">
        <aside className="sidebar">
          <FilterPanel filters={filters} onFilterChange={setFilters} />
          
          <button 
            className="stats-toggle-mobile"
            onClick={() => setShowStats(!showStats)}
          >
            <span>{getTranslation('statsTitle', language)}</span>
            <span className={`toggle-arrow ${showStats ? 'expanded' : ''}`}>▼</span>
          </button>
          
          <div className={`stats-panel ${showStats ? 'expanded' : ''}`}>
            <h3 className="stats-title">{getTranslation('statsTitle', language)}</h3>
            <div className="stat-item">
              <span className="stat-label">{getTranslation('displayedAuthors', language)}</span>
              <span className="stat-value">{getTranslation('authorsCount', language, stats.total)}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">{getTranslation('mangaArtists', language)}</span>
              <span className="stat-value">{getTranslation('authorsCount', language, stats.manga)}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">{getTranslation('animeDirectors', language)}</span>
              <span className="stat-value">{getTranslation('authorsCount', language, stats.anime)}</span>
            </div>
            
            {stats.topPrefectures.length > 0 && (
              <div className="top-prefectures">
                <h4>{getTranslation('birthPlaceRanking', language)}</h4>
                <ol>
                  {stats.topPrefectures.map(([pref, count]) => (
                    <li key={pref}>
                      <span className="pref-name">{translatePrefecture(pref, language)}</span>
                      <span className="pref-count">{getTranslation('authorsCount', language, count)}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        </aside>

        <main className="map-area">
          <JapanMap 
            authors={filteredAuthors}
            onAuthorSelect={handleAuthorSelect}
            selectedAuthor={selectedAuthor}
          />
          
          <AuthorList 
            authors={filteredAuthors}
            onAuthorSelect={handleAuthorSelect}
            selectedAuthor={selectedAuthor}
          />
        </main>
      </div>

      {selectedAuthor && (
        <AuthorCard 
          author={selectedAuthor} 
          onClose={handleAuthorClose} 
        />
      )}

      <footer className="footer">
        <p>{getTranslation('footer', language)}</p>
      </footer>

      <Analytics />
    </div>
  );
}

function LanguageToggle() {
  const { language, toggleLanguage } = useLanguage();

  return (
    <div className="language-toggle">
      <span className={`lang-label ${language === 'ja' ? 'active' : ''}`}>日本語</span>
      <label className="toggle-switch">
        <input
          type="checkbox"
          checked={language === 'en'}
          onChange={toggleLanguage}
        />
        <span className="toggle-slider"></span>
      </label>
      <span className={`lang-label ${language === 'en' ? 'active' : ''}`}>English</span>
    </div>
  );
}

export default App;
