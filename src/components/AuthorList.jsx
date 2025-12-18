import { useState, useMemo, useEffect, useRef } from 'react';
import { REGIONS, getRegionForPrefecture } from '../utils/regions';
import './AuthorList.css';

export default function AuthorList({ authors, onAuthorSelect, selectedAuthor }) {
  const [viewMode, setViewMode] = useState('region'); // 'region' or 'grid'
  const [expandedRegions, setExpandedRegions] = useState([]); // Default all collapsed
  const authorRefs = useRef({});

  // Expand region when an author is selected (e.g. from map)
  useEffect(() => {
    if (selectedAuthor) {
      const region = getRegionForPrefecture(selectedAuthor.prefecture);
      if (region) {
        setExpandedRegions(prev => {
          if (!prev.includes(region.id)) {
            return [...prev, region.id];
          }
          return prev;
        });

        // Scroll to author after a short delay to allow expansion
        setTimeout(() => {
          const element = authorRefs.current[selectedAuthor.id];
          if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }
        }, 100);
      }
    }
  }, [selectedAuthor]);

  const toggleRegion = (regionId) => {
    setExpandedRegions(prev => 
      prev.includes(regionId) 
        ? prev.filter(id => id !== regionId)
        : [...prev, regionId]
    );
  };

  const groupedAuthors = useMemo(() => {
    const groups = {};
    REGIONS.forEach(region => {
      groups[region.id] = authors.filter(author => 
        region.prefectures.includes(author.prefecture)
      );
    });
    return groups;
  }, [authors]);

  const RegionSection = ({ region }) => {
    const regionAuthors = groupedAuthors[region.id];
    if (regionAuthors.length === 0) return null;

    const isExpanded = expandedRegions.includes(region.id);

    return (
      <div className="region-section">
        <button 
          className="region-header"
          onClick={() => toggleRegion(region.id)}
        >
          <span className="region-title">{region.name}</span>
          <span className="region-count">{regionAuthors.length}名</span>
          <span className={`region-arrow ${isExpanded ? 'expanded' : ''}`}>▼</span>
        </button>
        
        {isExpanded && (
          <div className="region-grid">
            {regionAuthors.map(author => (
              <AuthorItem 
                key={author.id} 
                author={author} 
                isSelected={selectedAuthor?.id === author.id}
                onClick={() => onAuthorSelect(author)}
                ref={el => authorRefs.current[author.id] = el}
              />
            ))}
          </div>
        )}
      </div>
    );
  };

  const AuthorItem = ({ author, isSelected, onClick, ref }) => (
    <button
      ref={ref}
      className={`author-grid-item ${isSelected ? 'selected' : ''}`}
      onClick={onClick}
    >
      <div className="author-item-content">
        <div className="author-item-header">
          <span className={`category-dot ${author.category === 'アニメ監督' ? 'anime' : 'manga'}`}></span>
          <span className="author-item-name">{author.name}</span>
        </div>
        <div className="author-item-meta">
          <span className="author-item-pref">{author.prefecture}</span>
          <span className="author-item-work">{author.works[0]?.title}</span>
        </div>
      </div>
    </button>
  );

  return (
    <div className="author-list-container">
      <div className="author-list-header">
        <h3>作家一覧（{authors.length}名）</h3>
        <div className="view-toggle">
          <button 
            className={`toggle-btn ${viewMode === 'region' ? 'active' : ''}`}
            onClick={() => setViewMode('region')}
          >
            地域別
          </button>
          <button 
            className={`toggle-btn ${viewMode === 'grid' ? 'active' : ''}`}
            onClick={() => setViewMode('grid')}
          >
            一覧
          </button>
        </div>
      </div>

      <div className="author-list-content">
        {viewMode === 'region' ? (
          <div className="region-list">
            {REGIONS.map(region => (
              <RegionSection key={region.id} region={region} />
            ))}
          </div>
        ) : (
          <div className="simple-grid">
            {authors.map(author => (
              <AuthorItem 
                key={author.id} 
                author={author} 
                isSelected={selectedAuthor?.id === author.id}
                onClick={() => onAuthorSelect(author)}
                ref={el => authorRefs.current[author.id] = el}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

