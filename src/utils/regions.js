export const REGIONS = [
  {
    id: 'hokkaido_tohoku',
    name: '北海道・東北',
    nameEn: 'Hokkaido & Tohoku',
    prefectures: ['北海道', '青森県', '岩手県', '宮城県', '秋田県', '山形県', '福島県']
  },
  {
    id: 'kanto',
    name: '関東',
    nameEn: 'Kanto',
    prefectures: ['茨城県', '栃木県', '群馬県', '埼玉県', '千葉県', '東京都', '神奈川県']
  },
  {
    id: 'chubu',
    name: '中部',
    nameEn: 'Chubu',
    prefectures: ['新潟県', '富山県', '石川県', '福井県', '山梨県', '長野県', '岐阜県', '静岡県', '愛知県']
  },
  {
    id: 'kansai',
    name: '近畿',
    nameEn: 'Kansai',
    prefectures: ['三重県', '滋賀県', '京都府', '大阪府', '兵庫県', '奈良県', '和歌山県']
  },
  {
    id: 'chugoku_shikoku',
    name: '中国・四国',
    nameEn: 'Chugoku & Shikoku',
    prefectures: ['鳥取県', '島根県', '岡山県', '広島県', '山口県', '徳島県', '香川県', '愛媛県', '高知県']
  },
  {
    id: 'kyushu_okinawa',
    name: '九州・沖縄',
    nameEn: 'Kyushu & Okinawa',
    prefectures: ['福岡県', '佐賀県', '長崎県', '熊本県', '大分県', '宮崎県', '鹿児島県', '沖縄県']
  }
];

export function getRegionForPrefecture(prefecture) {
  for (const region of REGIONS) {
    if (region.prefectures.includes(prefecture)) {
      return region;
    }
  }
  return null;
}

