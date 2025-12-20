import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Author data
const authors = [
  { id: 1, name: "手塚治虫", nameEn: "Osamu Tezuka", category: "漫画家" },
  { id: 2, name: "鳥山明", nameEn: "Akira Toriyama", category: "漫画家" },
  { id: 3, name: "宮崎駿", nameEn: "Hayao Miyazaki", category: "アニメ監督" },
  { id: 4, name: "尾田栄一郎", nameEn: "Eiichiro Oda", category: "漫画家" },
  { id: 5, name: "井上雄彦", nameEn: "Takehiko Inoue", category: "漫画家" },
  { id: 6, name: "荒木飛呂彦", nameEn: "Hirohiko Araki", category: "漫画家" },
  { id: 7, name: "高橋留美子", nameEn: "Rumiko Takahashi", category: "漫画家" },
  { id: 8, name: "藤子・F・不二雄", nameEn: "Fujiko F. Fujio", category: "漫画家" },
  { id: 9, name: "冨樫義博", nameEn: "Yoshihiro Togashi", category: "漫画家" },
  { id: 10, name: "岸本斉史", nameEn: "Masashi Kishimoto", category: "漫画家" },
  { id: 11, name: "久保帯人", nameEn: "Tite Kubo", category: "漫画家" },
  { id: 12, name: "諫山創", nameEn: "Hajime Isayama", category: "漫画家" },
  { id: 13, name: "藤本タツキ", nameEn: "Tatsuki Fujimoto", category: "漫画家" },
  { id: 14, name: "吾峠呼世晴", nameEn: "Koyoharu Gotouge", category: "漫画家" },
  { id: 15, name: "芥見下々", nameEn: "Gege Akutami", category: "漫画家" },
  { id: 16, name: "青山剛昌", nameEn: "Gosho Aoyama", category: "漫画家" },
  { id: 17, name: "あだち充", nameEn: "Mitsuru Adachi", category: "漫画家" },
  { id: 18, name: "高橋陽一", nameEn: "Yoichi Takahashi", category: "漫画家" },
  { id: 19, name: "車田正美", nameEn: "Masami Kurumada", category: "漫画家" },
  { id: 20, name: "武内直子", nameEn: "Naoko Takeuchi", category: "漫画家" },
  { id: 21, name: "CLAMP", nameEn: "CLAMP", category: "漫画家" },
  { id: 22, name: "浦沢直樹", nameEn: "Naoki Urasawa", category: "漫画家" },
  { id: 23, name: "三浦建太郎", nameEn: "Kentaro Miura", category: "漫画家" },
  { id: 24, name: "北条司", nameEn: "Tsukasa Hojo", category: "漫画家" },
  { id: 25, name: "原哲夫", nameEn: "Tetsuo Hara", category: "漫画家" },
  { id: 26, name: "空知英秋", nameEn: "Hideaki Sorachi", category: "漫画家" },
  { id: 27, name: "荒川弘", nameEn: "Hiromu Arakawa", category: "漫画家" },
  { id: 28, name: "大友克洋", nameEn: "Katsuhiro Otomo", category: "漫画家" },
  { id: 29, name: "高畑勲", nameEn: "Isao Takahata", category: "アニメ監督" },
  { id: 30, name: "庵野秀明", nameEn: "Hideaki Anno", category: "アニメ監督" },
  { id: 31, name: "押井守", nameEn: "Mamoru Oshii", category: "アニメ監督" },
  { id: 32, name: "今敏", nameEn: "Satoshi Kon", category: "アニメ監督" },
  { id: 33, name: "新海誠", nameEn: "Makoto Shinkai", category: "アニメ監督" },
  { id: 34, name: "細田守", nameEn: "Mamoru Hosoda", category: "アニメ監督" },
  { id: 35, name: "萩尾望都", nameEn: "Moto Hagio", category: "漫画家" },
  { id: 36, name: "矢沢あい", nameEn: "Ai Yazawa", category: "漫画家" },
  { id: 37, name: "羽海野チカ", nameEn: "Chica Umino", category: "漫画家" },
  { id: 38, name: "ONE", nameEn: "ONE", category: "漫画家" },
  { id: 39, name: "永井豪", nameEn: "Go Nagai", category: "漫画家" },
  { id: 40, name: "松本零士", nameEn: "Leiji Matsumoto", category: "漫画家" }
];

function generateAuthorCardSVG(author) {
  const isAnime = author.category === 'アニメ監督';
  const badgeColor = isAnime ? '#e74c3c' : '#3498db';
  const badgeBgColor = isAnime ? 'rgba(231, 76, 60, 0.1)' : 'rgba(52, 152, 219, 0.1)';
  
  // Card dimensions
  const cardWidth = 320;
  const cardHeight = 120;
  const imgSize = 100;
  const padding = 10;
  const cornerRadius = 12;
  
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" 
     width="${cardWidth}" height="${cardHeight}" viewBox="0 0 ${cardWidth} ${cardHeight}">
  <defs>
    <!-- Shadow filter -->
    <filter id="shadow-${author.id}" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="#000" flood-opacity="0.1"/>
    </filter>
    <!-- Image clip -->
    <clipPath id="img-clip-${author.id}">
      <rect x="${padding}" y="${padding}" width="${imgSize}" height="${imgSize}" rx="${cornerRadius}" ry="${cornerRadius}"/>
    </clipPath>
  </defs>
  
  <!-- Card background -->
  <rect width="${cardWidth}" height="${cardHeight}" fill="white" rx="8" ry="8"/>
  
  <!-- Image container with shadow -->
  <g filter="url(#shadow-${author.id})">
    <rect x="${padding}" y="${padding}" width="${imgSize}" height="${imgSize}" 
          rx="${cornerRadius}" ry="${cornerRadius}" fill="white"/>
  </g>
  
  <!-- Author image -->
  <image x="${padding}" y="${padding}" width="${imgSize}" height="${imgSize}" 
         clip-path="url(#img-clip-${author.id})"
         preserveAspectRatio="xMidYMid slice"
         href="../images/${author.id}.jpg"/>
  
  <!-- Text container -->
  <g transform="translate(${padding + imgSize + 16}, ${padding})">
    <!-- Japanese name -->
    <text x="0" y="28" 
          font-family="'Zen Maru Gothic', 'Hiragino Kaku Gothic ProN', sans-serif" 
          font-size="22" font-weight="700" fill="#2c3e50">
      ${author.name}
    </text>
    
    <!-- English name -->
    <text x="0" y="52" 
          font-family="'Noto Sans JP', sans-serif" 
          font-size="13" font-weight="350" fill="#7f8c8d">
      ${author.nameEn}
    </text>
    
    <!-- Category badge -->
    <rect x="0" y="62" width="${author.category.length * 12 + 24}" height="26" 
          rx="13" ry="13" fill="${badgeBgColor}"/>
    <text x="12" y="80" 
          font-family="'Noto Sans JP', sans-serif" 
          font-size="12" font-weight="500" fill="${badgeColor}">
      ${author.category}
    </text>
  </g>
</svg>`;
}

// Create output directory
const outputDir = path.join(__dirname, '..', 'public', 'author-cards');
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

// Generate SVG files
authors.forEach(author => {
  const svg = generateAuthorCardSVG(author);
  const filename = `${author.id}-${author.nameEn.toLowerCase().replace(/[^a-z0-9]/g, '-')}.svg`;
  const filepath = path.join(outputDir, filename);
  fs.writeFileSync(filepath, svg);
  console.log(`Created: ${filename}`);
});

// Also create a combined SVG with all cards
function generateAllCardsSVG() {
  const cardWidth = 320;
  const cardHeight = 120;
  const cols = 4;
  const gap = 20;
  const rows = Math.ceil(authors.length / cols);
  const totalWidth = cols * cardWidth + (cols - 1) * gap + 40;
  const totalHeight = rows * cardHeight + (rows - 1) * gap + 40;
  
  let cardsContent = '';
  authors.forEach((author, index) => {
    const col = index % cols;
    const row = Math.floor(index / cols);
    const x = 20 + col * (cardWidth + gap);
    const y = 20 + row * (cardHeight + gap);
    
    const isAnime = author.category === 'アニメ監督';
    const badgeColor = isAnime ? '#e74c3c' : '#3498db';
    const badgeBgColor = isAnime ? 'rgba(231, 76, 60, 0.1)' : 'rgba(52, 152, 219, 0.1)';
    const imgSize = 100;
    const padding = 10;
    const cornerRadius = 12;
    
    cardsContent += `
    <!-- Card ${author.id}: ${author.name} -->
    <g transform="translate(${x}, ${y})">
      <!-- Card background with shadow -->
      <rect width="${cardWidth}" height="${cardHeight}" fill="white" rx="8" ry="8" 
            filter="url(#card-shadow)"/>
      
      <!-- Image container with shadow -->
      <g filter="url(#img-shadow)">
        <rect x="${padding}" y="${padding}" width="${imgSize}" height="${imgSize}" 
              rx="${cornerRadius}" ry="${cornerRadius}" fill="white"/>
      </g>
      
      <!-- Author image -->
      <image x="${padding}" y="${padding}" width="${imgSize}" height="${imgSize}" 
             clip-path="url(#img-clip-${author.id})"
             preserveAspectRatio="xMidYMid slice"
             href="../images/${author.id}.jpg"/>
      
      <!-- Text container -->
      <g transform="translate(${padding + imgSize + 16}, ${padding})">
        <!-- Japanese name -->
        <text x="0" y="28" 
              font-family="'Zen Maru Gothic', 'Hiragino Kaku Gothic ProN', sans-serif" 
              font-size="22" font-weight="700" fill="#2c3e50">
          ${author.name}
        </text>
        
        <!-- English name -->
        <text x="0" y="52" 
              font-family="'Noto Sans JP', sans-serif" 
              font-size="13" font-weight="350" fill="#7f8c8d">
          ${author.nameEn}
        </text>
        
        <!-- Category badge -->
        <rect x="0" y="62" width="${author.category.length * 12 + 24}" height="26" 
              rx="13" ry="13" fill="${badgeBgColor}"/>
        <text x="12" y="80" 
              font-family="'Noto Sans JP', sans-serif" 
              font-size="12" font-weight="500" fill="${badgeColor}">
          ${author.category}
        </text>
      </g>
    </g>`;
  });
  
  // Generate clip paths for all authors
  let clipPaths = '';
  authors.forEach(author => {
    const col = authors.indexOf(author) % cols;
    const row = Math.floor(authors.indexOf(author) / cols);
    const x = 20 + col * (cardWidth + gap);
    const y = 20 + row * (cardHeight + gap);
    clipPaths += `
      <clipPath id="img-clip-${author.id}">
        <rect x="${x + 10}" y="${y + 10}" width="100" height="100" rx="12" ry="12"/>
      </clipPath>`;
  });
  
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" 
     width="${totalWidth}" height="${totalHeight}" viewBox="0 0 ${totalWidth} ${totalHeight}">
  <defs>
    <!-- Card shadow -->
    <filter id="card-shadow" x="-10%" y="-10%" width="120%" height="130%">
      <feDropShadow dx="0" dy="2" stdDeviation="4" flood-color="#000" flood-opacity="0.08"/>
    </filter>
    <!-- Image shadow -->
    <filter id="img-shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="#000" flood-opacity="0.1"/>
    </filter>
    ${clipPaths}
  </defs>
  
  <!-- Background -->
  <rect width="${totalWidth}" height="${totalHeight}" fill="#f5f5f5"/>
  
  <!-- Cards -->
  ${cardsContent}
</svg>`;
}

// Save combined SVG
const allCardsSvg = generateAllCardsSVG();
fs.writeFileSync(path.join(outputDir, 'all-author-cards.svg'), allCardsSvg);
console.log('Created: all-author-cards.svg');

console.log(`\n✅ Generated ${authors.length} author card SVGs in ${outputDir}`);

