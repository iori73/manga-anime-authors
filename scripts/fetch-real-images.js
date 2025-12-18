import https from 'https';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 作品名とIDのマッピング
const works = [
  {id: 1, query: "Tetsuwan Atom", type: "manga"}, // 鉄腕アトム
  {id: 2, query: "Dragon Ball", type: "manga"}, // ドラゴンボール
  {id: 3, query: "Tonari no Totoro", type: "anime"}, // となりのトトロ
  {id: 4, query: "One Piece", type: "manga"}, // ONE PIECE
  {id: 5, query: "Slam Dunk", type: "manga"}, // SLAM DUNK
  {id: 6, query: "JoJo no Kimyou na Bouken", type: "manga"}, // ジョジョの奇妙な冒険
  {id: 7, query: "Urusei Yatsura", type: "manga"}, // うる星やつら
  {id: 8, query: "Doraemon", type: "manga"}, // ドラえもん
  {id: 9, query: "Hunter x Hunter", type: "manga"}, // HUNTER×HUNTER
  {id: 10, query: "Naruto", type: "manga"}, // NARUTO
  {id: 11, query: "Bleach", type: "manga"}, // BLEACH
  {id: 12, query: "Shingeki no Kyojin", type: "manga"}, // 進撃の巨人
  {id: 13, query: "Chainsaw Man", type: "manga"}, // チェンソーマン
  {id: 14, query: "Kimetsu no Yaiba", type: "manga"}, // 鬼滅の刃
  {id: 15, query: "Jujutsu Kaisen", type: "manga"}, // 呪術廻戦
  {id: 16, query: "Meitantei Conan", type: "manga"}, // 名探偵コナン
  {id: 17, query: "Touch", type: "manga"}, // タッチ
  {id: 18, query: "Captain Tsubasa", type: "manga"}, // キャプテン翼
  {id: 19, query: "Saint Seiya", type: "manga"}, // 聖闘士星矢
  {id: 20, query: "Sailor Moon", type: "manga"}, // 美少女戦士セーラームーン
  {id: 21, query: "Cardcaptor Sakura", type: "manga"}, // カードキャプターさくら
  {id: 22, query: "Monster", type: "manga"}, // MONSTER
  {id: 23, query: "Berserk", type: "manga"}, // ベルセルク
  {id: 24, query: "City Hunter", type: "manga"}, // シティーハンター
  {id: 25, query: "Hokuto no Ken", type: "manga"}, // 北斗の拳
  {id: 26, query: "Gintama", type: "manga"}, // 銀魂
  {id: 27, query: "Fullmetal Alchemist", type: "manga"}, // 鋼の錬金術師
  {id: 28, query: "Akira", type: "manga"}, // AKIRA
  {id: 29, query: "Hotaru no Haka", type: "anime"}, // 火垂るの墓
  {id: 30, query: "Neon Genesis Evangelion", type: "anime"}, // 新世紀エヴァンゲリオン
  {id: 31, query: "Ghost in the Shell", type: "anime"}, // 攻殻機動隊
  {id: 32, query: "Perfect Blue", type: "anime"}, // パーフェクトブルー
  {id: 33, query: "Kimi no Na wa", type: "anime"}, // 君の名は。
  {id: 34, query: "Toki wo Kakeru Shoujo", type: "anime"}, // 時をかける少女
  {id: 35, query: "Poe no Ichizoku", type: "manga"}, // ポーの一族
  {id: 36, query: "Nana", type: "manga"}, // NANA
  {id: 37, query: "Hachimitsu to Clover", type: "manga"}, // ハチミツとクローバー
  {id: 38, query: "One Punch Man", type: "manga"}, // ワンパンマン
  {id: 39, query: "Devilman", type: "manga"}, // デビルマン
  {id: 40, query: "Ginga Tetsudou 999", type: "manga"} // 銀河鉄道999
];

const imagesDir = path.join(__dirname, '..', 'public', 'images');

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function fetchJSON(url) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          reject(e);
        }
      });
    }).on('error', reject);
  });
}

function downloadImage(url, filepath) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(filepath);
    https.get(url, (res) => {
      res.pipe(file);
      file.on('finish', () => {
        file.close();
        resolve();
      });
    }).on('error', (err) => {
      fs.unlink(filepath, () => {});
      reject(err);
    });
  });
}

async function fetchAndDownloadImage(work) {
  try {
    const query = encodeURIComponent(work.query);
    const apiUrl = `https://api.jikan.moe/v4/${work.type}?q=${query}&limit=1`;
    
    console.log(`検索中: ${work.query}...`);
    const data = await fetchJSON(apiUrl);
    
    if (data.data && data.data.length > 0) {
      const item = data.data[0];
      const imageUrl = item.images.jpg.large_image_url || item.images.jpg.image_url;
      
      const ext = '.jpg';
      const filepath = path.join(imagesDir, `${work.id}${ext}`);
      
      console.log(`ダウンロード中: ${work.query} -> ${work.id}${ext}`);
      await downloadImage(imageUrl, filepath);
      console.log(`✓ 完了: ${work.id}${ext}`);
      return true;
    } else {
      console.log(`✗ 見つかりません: ${work.query}`);
      return false;
    }
  } catch (error) {
    console.log(`✗ エラー: ${work.query} - ${error.message}`);
    return false;
  }
}

async function main() {
  console.log('Jikan API から画像を取得します...\n');
  
  let success = 0;
  let failed = 0;
  
  for (const work of works) {
    const result = await fetchAndDownloadImage(work);
    if (result) {
      success++;
    } else {
      failed++;
    }
    
    // APIのレート制限を考慮して待機（1秒）
    await sleep(1000);
  }
  
  console.log(`\n完了！`);
  console.log(`成功: ${success}件`);
  console.log(`失敗: ${failed}件`);
}

main();

