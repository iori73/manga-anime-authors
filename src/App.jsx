import { useState, useMemo } from 'react';
import JapanMap from './components/JapanMap';
import FilterPanel from './components/FilterPanel';
import AuthorList from './components/AuthorList';
import AuthorCard from './components/AuthorCard';
import authorsData from './data/authors.json';
import './App.css';

function App() {
  const [selectedAuthor, setSelectedAuthor] = useState(null);
  const [filters, setFilters] = useState({
    birthDecades: [],
    category: 'すべて',
    searchQuery: ''
  });

  const getDecadeFromYear = (year) => {
    const decade = Math.floor(year / 10) * 10;
    return `${decade}s`;
  };

  const filteredAuthors = useMemo(() => {
    return authorsData.filter(author => {
      // Category filter
      if (filters.category !== 'すべて' && author.category !== filters.category) {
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
                         author.nameRomaji.toLowerCase().includes(query);
        const workMatch = author.works.some(work => 
          work.title.toLowerCase().includes(query) ||
          work.titleRomaji.toLowerCase().includes(query)
        );
        const prefectureMatch = author.prefecture.includes(filters.searchQuery);
        
        if (!nameMatch && !workMatch && !prefectureMatch) {
          return false;
        }
      }

      return true;
    });
  }, [filters]);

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

  return (
    <div className="app">
      <header className="header">
        <h1 className="title">日本の漫画家・アニメ作家 出身地マップ</h1>
        <p className="subtitle">
          日本を代表するクリエイターたちの出身地を可視化
        </p>
      </header>

      <div className="main-content">
        <aside className="sidebar">
          <FilterPanel filters={filters} onFilterChange={setFilters} />
          
          <div className="stats-panel">
            <h3 className="stats-title">統計情報</h3>
            <div className="stat-item">
              <span className="stat-label">表示中の作家</span>
              <span className="stat-value">{stats.total}名</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">漫画家</span>
              <span className="stat-value">{stats.manga}名</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">アニメ監督</span>
              <span className="stat-value">{stats.anime}名</span>
            </div>
            
            {stats.topPrefectures.length > 0 && (
              <div className="top-prefectures">
                <h4>出身地ランキング</h4>
                <ol>
                  {stats.topPrefectures.map(([pref, count]) => (
                    <li key={pref}>
                      <span className="pref-name">{pref}</span>
                      <span className="pref-count">{count}名</span>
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
            onAuthorSelect={setSelectedAuthor}
            selectedAuthor={selectedAuthor}
          />
          
          <AuthorList 
            authors={filteredAuthors}
            onAuthorSelect={setSelectedAuthor}
            selectedAuthor={selectedAuthor}
          />
        </main>
      </div>

      {selectedAuthor && (
        <AuthorCard 
          author={selectedAuthor} 
          onClose={() => setSelectedAuthor(null)} 
        />
      )}

      <footer className="footer">
        <p>データは主にWikipediaを参考に作成しています</p>
      </footer>
    </div>
  );
}

export default App;
