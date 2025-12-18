import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const authors = [
  {id: 1, title: "鉄腕アトム", color: "#4A90E2"},
  {id: 2, title: "ドラゴンボール", color: "#F5A623"},
  {id: 3, title: "となりのトトロ", color: "#7ED321"},
  {id: 4, title: "ONE PIECE", color: "#D0021B"},
  {id: 5, title: "SLAM DUNK", color: "#E74C3C"},
  {id: 6, title: "ジョジョの奇妙な冒険", color: "#9B59B6"},
  {id: 7, title: "うる星やつら", color: "#E67E22"},
  {id: 8, title: "ドラえもん", color: "#3498DB"},
  {id: 9, title: "HUNTER×HUNTER", color: "#2ECC71"},
  {id: 10, title: "NARUTO", color: "#F39C12"},
  {id: 11, title: "BLEACH", color: "#34495E"},
  {id: 12, title: "進撃の巨人", color: "#95A5A6"},
  {id: 13, title: "チェンソーマン", color: "#E74C3C"},
  {id: 14, title: "鬼滅の刃", color: "#16A085"},
  {id: 15, title: "呪術廻戦", color: "#2C3E50"},
  {id: 16, title: "名探偵コナン", color: "#3498DB"},
  {id: 17, title: "タッチ", color: "#E67E22"},
  {id: 18, title: "キャプテン翼", color: "#27AE60"},
  {id: 19, title: "聖闘士星矢", color: "#8E44AD"},
  {id: 20, title: "セーラームーン", color: "#EC87C0"},
  {id: 21, title: "カードキャプターさくら", color: "#FF6B9D"},
  {id: 22, title: "MONSTER", color: "#34495E"},
  {id: 23, title: "ベルセルク", color: "#2C3E50"},
  {id: 24, title: "シティーハンター", color: "#3498DB"},
  {id: 25, title: "北斗の拳", color: "#C0392B"},
  {id: 26, title: "銀魂", color: "#95A5A6"},
  {id: 27, title: "鋼の錬金術師", color: "#F39C12"},
  {id: 28, title: "AKIRA", color: "#E74C3C"},
  {id: 29, title: "火垂るの墓", color: "#E67E22"},
  {id: 30, title: "エヴァンゲリオン", color: "#9B59B6"},
  {id: 31, title: "攻殻機動隊", color: "#3498DB"},
  {id: 32, title: "パーフェクトブルー", color: "#8E44AD"},
  {id: 33, title: "君の名は。", color: "#3498DB"},
  {id: 34, title: "時をかける少女", color: "#E67E22"},
  {id: 35, title: "ポーの一族", color: "#8E44AD"},
  {id: 36, title: "NANA", color: "#E74C3C"},
  {id: 37, title: "ハチミツとクローバー", color: "#F39C12"},
  {id: 38, title: "ワンパンマン", color: "#F1C40F"},
  {id: 39, title: "デビルマン", color: "#C0392B"},
  {id: 40, title: "銀河鉄道999", color: "#2C3E50"}
];

function generateSVG(author) {
  const width = 300;
  const height = 400;
  const fontSize = 36;
  const lineHeight = 48;
  
  // タイトルを縦書き風に配置
  const chars = author.title.split('');
  const totalHeight = chars.length * lineHeight;
  const startY = (height - totalHeight) / 2 + fontSize;
  
  const textElements = chars.map((char, i) => {
    const y = startY + i * lineHeight;
    return `<text x="50%" y="${y}" font-size="${fontSize}" font-weight="900" fill="white" text-anchor="middle" filter="url(#shadow)">${escapeXml(char)}</text>`;
  }).join('\n    ');
  
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <linearGradient id="bg-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" style="stop-color:${author.color};stop-opacity:1" />
      <stop offset="100%" style="stop-color:${author.color};stop-opacity:0.7" />
    </linearGradient>
    <filter id="shadow" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur in="SourceAlpha" stdDeviation="3"/>
      <feOffset dx="2" dy="2" result="offsetblur"/>
      <feComponentTransfer>
        <feFuncA type="linear" slope="0.5"/>
      </feComponentTransfer>
      <feMerge>
        <feMergeNode/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
  </defs>
  <rect width="${width}" height="${height}" fill="url(#bg-gradient)"/>
  <g>
    ${textElements}
  </g>
</svg>`;
}

function escapeXml(unsafe) {
  return unsafe.replace(/[<>&'"]/g, (c) => {
    switch (c) {
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '&': return '&amp;';
      case '\'': return '&apos;';
      case '"': return '&quot;';
    }
  });
}

const imagesDir = path.join(__dirname, '..', 'public', 'images');

// 画像を生成
authors.forEach(author => {
  const svg = generateSVG(author);
  const filename = path.join(imagesDir, `${author.id}.svg`);
  fs.writeFileSync(filename, svg, 'utf8');
  console.log(`生成完了: ${author.id}.svg - ${author.title}`);
});

console.log('\nすべての画像を生成しました！');

