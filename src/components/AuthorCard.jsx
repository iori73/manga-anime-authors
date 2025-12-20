import { useLanguage } from '../contexts/LanguageContext';
import { getTranslation } from '../utils/translations';
import { translatePrefecture, translateCategory } from '../utils/translationMaps';

export default function AuthorCard({ author, onClose }) {
  const { language } = useLanguage();
  
  if (!author) return null;
  
  const displayName = language === 'en' ? author.nameEn : author.name;
  const displayCategory = translateCategory(author.category, language);

  const getDecadeFromYear = (year) => {
    const decade = Math.floor(year / 10) * 10;
    return `${decade}年代`;
  };

  // ローカル画像を優先、なければ外部URLを使用
  const getImageUrl = () => {
    // ローカル画像のパス（jpg, png, svg, webpをサポート）
    const localImageJpg = `/images/${author.id}.jpg`;
    
    // まずローカルJPG画像を試す（実際の作品画像）
    // 実際の読み込みはブラウザで行われ、onErrorで他の形式にフォールバック
    return localImageJpg;
  };

  const handleImageError = (e) => {
    // ローカルjpgが失敗したら、pngを試す
    if (e.target.src.endsWith('.jpg') && !e.target.src.startsWith('http')) {
      e.target.src = `/images/${author.id}.png`;
    }
    // pngも失敗したら、svgを試す
    else if (e.target.src.endsWith('.png') && !e.target.src.startsWith('http')) {
      e.target.src = `/images/${author.id}.svg`;
    }
    // svgも失敗したら、外部URLを試す
    else if (e.target.src.endsWith('.svg')) {
      if (author.imageUrl && author.imageUrl.startsWith('http')) {
        e.target.src = author.imageUrl;
      } else {
        // 外部URLもない場合は、フォールバック表示
        e.target.style.display = 'none';
        e.target.nextSibling.style.display = 'flex';
      }
    }
    // 外部URLも失敗したら、フォールバック表示
    else if (e.target.src.startsWith('http')) {
      e.target.style.display = 'none';
      e.target.nextSibling.style.display = 'flex';
    }
  };

  return (
    <div className="author-card-overlay" onClick={onClose}>
      <div className="author-card" onClick={(e) => e.stopPropagation()}>
        <button className="close-btn" onClick={onClose}>×</button>
        
        <div className="author-header">
          <div className="author-image-container">
            <img 
              src={getImageUrl()} 
              alt={author.works[0]?.title || author.name}
              className="author-image"
              onError={handleImageError}
            />
            <div className="author-image-fallback" style={{ display: 'none' }}>
              {author.name.substring(0, 2)}
            </div>
          </div>
          <div className="author-info">
            <h2 className="author-name">{displayName}</h2>
            <p className="author-name-romaji">{author.nameRomaji}</p>
            <span className={`author-category ${author.category === 'アニメ監督' ? 'anime' : 'manga'}`}>
              {displayCategory}
            </span>
          </div>
        </div>

        <div className="author-details">
          <div className="detail-row">
            <span className="detail-label">{getTranslation('birthPlace', language)}</span>
            <span className="detail-value">{translatePrefecture(author.prefecture, language)}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">{getTranslation('birthYear', language)}</span>
            <span className="detail-value">
              {getTranslation('year', language, author.birthYear)}
              {author.deathYear && ` - ${getTranslation('year', language, author.deathYear)}`}
            </span>
          </div>
          <div className="detail-row">
            <span className="detail-label">{getTranslation('activeDecades', language)}</span>
            <span className="detail-value">{author.activeDecades.join(', ')}</span>
          </div>
        </div>

        <div className="author-works">
          <h3 className="works-title">{getTranslation('masterpieces', language)}</h3>
          <ul className="works-list">
            {author.works.map((work, index) => {
              const displayTitle = language === 'en' ? work.titleEn : work.title;
              return (
                <li key={index} className="work-item">
                  <span className="work-title">{displayTitle}</span>
                  <span className="work-year">{getTranslation('year', language, work.year)}</span>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="author-links">
          <a 
            href={author.wikipediaUrl} 
            target="_blank" 
            rel="noopener noreferrer"
            className="wikipedia-link"
          >
            {getTranslation('viewWikipedia', language)}
          </a>
        </div>
      </div>
    </div>
  );
}

