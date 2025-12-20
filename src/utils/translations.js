export const translations = {
  ja: {
    // Header
    title: '日本の漫画家・アニメ作家 出身地マップ',
    subtitle: '日本を代表するクリエイターたちの出身地を可視化',
    
    // Stats
    statsTitle: '統計情報',
    displayedAuthors: '表示中の作家',
    mangaArtists: '漫画家',
    animeDirectors: 'アニメ監督',
    birthPlaceRanking: '出身地ランキング',
    authorsCount: (count) => `${count}名`,
    
    // Filter Panel
    filter: 'フィルター',
    category: 'カテゴリ',
    all: 'すべて',
    manga: '漫画家',
    anime: 'アニメ監督',
    birthDecade: '生年（年代）',
    allDecades: 'すべての年代',
    selectAll: 'すべて選択',
    clear: 'クリア',
    decadesSelected: (count) => `${count}個の年代を選択`,
    search: '検索',
    searchPlaceholder: '作家名・作品名で検索...',
    legend: '凡例',
    
    // Author List
    authorList: '作家一覧',
    authorsCountList: (count) => `作家一覧（${count}名）`,
    byRegion: '地域別',
    list: '一覧',
    
    // Author Card
    birthPlace: '出身地',
    birthYear: '生年',
    activeDecades: '活動年代',
    masterpieces: '代表作',
    year: (year) => `${year}年`,
    viewWikipedia: 'Wikipediaで詳細を見る →',
    
    // Footer
    footer: 'データは主にWikipediaを参考に作成しています',
    
    // Categories (for filtering)
    categories: {
      all: 'すべて',
      manga: '漫画家',
      anime: 'アニメ監督'
    }
  },
  en: {
    // Header
    title: 'Japanese Manga & Anime Creators Birthplace Map',
    subtitle: 'Visualizing the birthplaces of Japan\'s leading creators',
    
    // Stats
    statsTitle: 'Statistics',
    displayedAuthors: 'Displayed Authors',
    mangaArtists: 'Manga Artists',
    animeDirectors: 'Anime Directors',
    birthPlaceRanking: 'Birthplace Ranking',
    authorsCount: (count) => `${count} authors`,
    
    // Filter Panel
    filter: 'Filter',
    category: 'Category',
    all: 'All',
    manga: 'Manga Artists',
    anime: 'Anime Directors',
    birthDecade: 'Birth Decade',
    allDecades: 'All Decades',
    selectAll: 'Select All',
    clear: 'Clear',
    decadesSelected: (count) => `${count} decades selected`,
    search: 'Search',
    searchPlaceholder: 'Search by author name or work title...',
    legend: 'Legend',
    
    // Author List
    authorList: 'Author List',
    authorsCountList: (count) => `Author List (${count} authors)`,
    byRegion: 'By Region',
    list: 'List',
    
    // Author Card
    birthPlace: 'Birthplace',
    birthYear: 'Birth Year',
    activeDecades: 'Active Decades',
    masterpieces: 'Masterpieces',
    year: (year) => `${year}`,
    viewWikipedia: 'View on Wikipedia →',
    
    // Footer
    footer: 'Data is primarily based on Wikipedia',
    
    // Categories (for filtering)
    categories: {
      all: 'All',
      manga: 'Manga Artists',
      anime: 'Anime Directors'
    }
  }
};

export function getTranslation(key, language = 'ja', ...args) {
  const lang = translations[language] || translations.ja;
  const value = lang[key];
  
  if (typeof value === 'function') {
    return value(...args);
  }
  
  return value || key;
}

