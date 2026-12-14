import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  Landmark,
  BookOpen,
  Globe,
  Crown,
  Sparkles,
  ExternalLink,
  X,
  Moon,
  Sun,
  Languages,
  ChevronRight,
  ScrollText,
  Loader2,
  AlertCircle,
  Search,
  MapPin,
  Zap,
  Users,
  Link2,
  ArrowUpDown,
} from 'lucide-react';

const SPINE_PALETTE = [
  { bg: 'bg-[#46178F]', border: 'border-[#2D0E5E]', badge: 'bg-[#E9D5FF] text-[#3B0764]' },
  { bg: 'bg-[#1368CE]', border: 'border-[#0B4285]', badge: 'bg-[#DBEAFE] text-[#1E3A8A]' },
  { bg: 'bg-[#26890C]', border: 'border-[#185C06]', badge: 'bg-[#DCFCE7] text-[#14532D]' },
  { bg: 'bg-[#D89E00]', border: 'border-[#946B00]', badge: 'bg-[#FEF3C7] text-[#78350F]' },
  { bg: 'bg-[#E21B3C]', border: 'border-[#9E1028]', badge: 'bg-[#FFE4E6] text-[#881337]' },
  { bg: 'bg-[#0AA3A3]', border: 'border-[#066B6B]', badge: 'bg-[#CCFBF1] text-[#115E59]' },
];

const ERA_TAB_PALETTE = [
  {
    active: 'bg-[#7C2D12] border-[#431407] text-[#FEF3C7] ring-2 ring-[#FACC15]',
    idle: 'bg-[#9A3412]/90 hover:bg-[#B45309] border-[#5C1D09] text-amber-50',
  },
  {
    active: 'bg-[#6D28D9] border-[#4C1D95] text-white ring-2 ring-[#FACC15]',
    idle: 'bg-[#7E22CE]/90 hover:bg-[#9333EA] border-[#4C1D95] text-purple-50',
  },
  {
    active: 'bg-[#B91C1C] border-[#7F1D1D] text-white ring-2 ring-[#FACC15]',
    idle: 'bg-[#DC2626]/90 hover:bg-[#EF4444] border-[#7F1D1D] text-rose-50',
  },
  {
    active: 'bg-[#0F766E] border-[#115E59] text-white ring-2 ring-[#FACC15]',
    idle: 'bg-[#0D9488]/90 hover:bg-[#14B8A6] border-[#115E59] text-teal-50',
  },
  {
    active: 'bg-[#1D4ED8] border-[#1E3A8A] text-white ring-2 ring-[#FACC15]',
    idle: 'bg-[#2563EB]/90 hover:bg-[#3B82F6] border-[#1E3A8A] text-blue-50',
  },
  {
    active: 'bg-[#B45309] border-[#78350F] text-white ring-2 ring-[#FACC15]',
    idle: 'bg-[#D97706]/90 hover:bg-[#F59E0B] border-[#78350F] text-amber-50',
  },
  {
    active: 'bg-[#BE185D] border-[#831843] text-white ring-2 ring-[#FACC15]',
    idle: 'bg-[#DB2777]/90 hover:bg-[#EC4899] border-[#831843] text-pink-50',
  },
  {
    active: 'bg-[#15803D] border-[#14532D] text-white ring-2 ring-[#FACC15]',
    idle: 'bg-[#16A34A]/90 hover:bg-[#22C55E] border-[#14532D] text-emerald-50',
  },
  {
    active: 'bg-[#4338CA] border-[#312E81] text-white ring-2 ring-[#FACC15]',
    idle: 'bg-[#4F46E5]/90 hover:bg-[#6366F1] border-[#312E81] text-indigo-50',
  },
  {
    active: 'bg-[#0369A1] border-[#0C4A6E] text-white ring-2 ring-[#FACC15]',
    idle: 'bg-[#0284C7]/90 hover:bg-[#0EA5E9] border-[#0C4A6E] text-sky-50',
  },
  {
    active: 'bg-[#6B21A8] border-[#3B0764] text-[#FACC15] ring-2 ring-[#FACC15]',
    idle: 'bg-[#9333EA]/90 hover:bg-[#A855F7] border-[#581C87] text-fuchsia-50',
  },
];

const CHINA_CARD_THEMES = [
  {
    card: 'bg-gradient-to-br from-[#FFE4E6] via-[#FFF1F2] to-[#FEF3C7] dark:from-[#3B1228] dark:via-[#2A173B] dark:to-[#3B2614] border-[#E21B3C]/55 hover:border-[#E21B3C]',
    badge: 'bg-gradient-to-r from-[#E21B3C] to-[#BE123C] text-white',
    divider: 'border-rose-300/80 dark:border-rose-800/60',
  },
  {
    card: 'bg-gradient-to-br from-[#FFEDD5] via-[#FFF7ED] to-[#FCE7F3] dark:from-[#3D1C12] dark:via-[#2A173B] dark:to-[#3A1429] border-[#EA580C]/55 hover:border-[#EA580C]',
    badge: 'bg-gradient-to-r from-[#EA580C] to-[#E21B3C] text-white',
    divider: 'border-orange-300/80 dark:border-orange-800/60',
  },
  {
    card: 'bg-gradient-to-br from-[#FCE7F3] via-[#FDF2F8] to-[#EDE9FE] dark:from-[#3B1334] dark:via-[#2A173B] dark:to-[#27184A] border-[#DB2777]/55 hover:border-[#DB2777]',
    badge: 'bg-gradient-to-r from-[#DB2777] to-[#9333EA] text-white',
    divider: 'border-pink-300/80 dark:border-pink-800/60',
  },
];

const GLOBAL_CARD_THEMES = [
  {
    card: 'bg-gradient-to-br from-[#DBEAFE] via-[#EFF6FF] to-[#E0E7FF] dark:from-[#12264D] dark:via-[#162447] dark:to-[#1E1B4B] border-[#1368CE]/55 hover:border-[#1368CE]',
    badge: 'bg-gradient-to-r from-[#1368CE] to-[#4F46E5] text-white',
    divider: 'border-blue-300/80 dark:border-blue-800/60',
  },
  {
    card: 'bg-gradient-to-br from-[#CCFBF1] via-[#F0FDFA] to-[#E0F2FE] dark:from-[#0E3638] dark:via-[#162447] dark:to-[#122B42] border-[#0AA3A3]/55 hover:border-[#0AA3A3]',
    badge: 'bg-gradient-to-r from-[#0AA3A3] to-[#0284C7] text-white',
    divider: 'border-teal-300/80 dark:border-teal-800/60',
  },
  {
    card: 'bg-gradient-to-br from-[#E0E7FF] via-[#EEF2FF] to-[#F3E8FF] dark:from-[#1E1B4B] dark:via-[#162447] dark:to-[#2E1647] border-[#4F46E5]/55 hover:border-[#4F46E5]',
    badge: 'bg-gradient-to-r from-[#4F46E5] to-[#7E22CE] text-white',
    divider: 'border-indigo-300/80 dark:border-indigo-800/60',
  },
];

const CATEGORY_META = {
  all: {
    zh: '全部主題',
    en: 'All Topics',
    active: 'bg-[#46178F] border-[#2D0E5E] text-white ring-2 ring-offset-1 ring-[#FACC15]',
    idle: 'bg-[#7E22CE] hover:bg-[#9333EA] border-[#4C1D95] text-white',
  },
  politics: {
    zh: '政治制度',
    en: 'Politics',
    active: 'bg-[#E21B3C] border-[#9E1028] text-white ring-2 ring-offset-1 ring-[#FACC15]',
    idle: 'bg-[#E11D48] hover:bg-[#F43F5E] border-[#881337] text-white',
  },
  war: {
    zh: '軍事外交',
    en: 'War & Diplomacy',
    active: 'bg-[#D89E00] border-[#946B00] text-[#1E1400] ring-2 ring-offset-1 ring-[#46178F]',
    idle: 'bg-[#F59E0B] hover:bg-[#FBBF24] border-[#B45309] text-[#1E1400]',
  },
  economy: {
    zh: '經濟貿易',
    en: 'Economy',
    active: 'bg-[#26890C] border-[#185C06] text-white ring-2 ring-offset-1 ring-[#FACC15]',
    idle: 'bg-[#16A34A] hover:bg-[#22C55E] border-[#14532D] text-white',
  },
  culture: {
    zh: '思想文化',
    en: 'Culture',
    active: 'bg-[#1368CE] border-[#0B4285] text-white ring-2 ring-offset-1 ring-[#FACC15]',
    idle: 'bg-[#2563EB] hover:bg-[#3B82F6] border-[#1E3A8A] text-white',
  },
  science: {
    zh: '科技探索',
    en: 'Science',
    active: 'bg-[#0AA3A3] border-[#066B6B] text-white ring-2 ring-offset-1 ring-[#FACC15]',
    idle: 'bg-[#0D9488] hover:bg-[#14B8A6] border-[#115E59] text-white',
  },
  society: {
    zh: '社會民生',
    en: 'Society & Life',
    active: 'bg-[#C2410C] border-[#7C2D12] text-white ring-2 ring-offset-1 ring-[#FACC15]',
    idle: 'bg-[#EA580C] hover:bg-[#F97316] border-[#9A3412] text-white',
  },
  law: {
    zh: '律法典章',
    en: 'Law & Codes',
    active: 'bg-[#3730A3] border-[#1E1B4B] text-white ring-2 ring-offset-1 ring-[#FACC15]',
    idle: 'bg-[#4F46E5] hover:bg-[#6366F1] border-[#312E81] text-white',
  },
  religion: {
    zh: '宗教信仰',
    en: 'Religion & Beliefs',
    active: 'bg-[#9D174D] border-[#500724] text-white ring-2 ring-offset-1 ring-[#FACC15]',
    idle: 'bg-[#DB2777] hover:bg-[#EC4899] border-[#831843] text-white',
  },
  arts: {
    zh: '文學藝術',
    en: 'Arts & Literature',
    active: 'bg-[#86198F] border-[#4A044E] text-white ring-2 ring-offset-1 ring-[#FACC15]',
    idle: 'bg-[#C026D3] hover:bg-[#D946EF] border-[#701A75] text-white',
  },
  environment: {
    zh: '生態災疫',
    en: 'Environment & Plagues',
    active: 'bg-[#047857] border-[#022C22] text-white ring-2 ring-offset-1 ring-[#FACC15]',
    idle: 'bg-[#059669] hover:bg-[#10B981] border-[#065F46] text-white',
  },
};

const TOPIC_KEYWORDS = {
  society: [
    '民生', '百姓', '飲食', '茶', '絲綢', '鹽', '戶籍', '編戶', '人口', '農民', '自耕農',
    '莊園', '城市', '市集', '浴場', '女性', '女權', '婚姻', '家庭', '教育', '私學', '太學',
    '科舉', '書院', '救濟', '福利', '醫療', '養生', '民俗', '節日', '衣食', '生活',
    'daily life', 'food', 'cuisine', 'tea', 'silk', 'salt', 'household', 'population',
    'peasant', 'urban', 'women', 'gender', 'education', 'academy', 'welfare', 'society',
    'civic', 'social', 'festival', 'custom',
  ],
  law: [
    '法典', '律令', '刑法', '法律', '憲法', '憲政', '法治', '訴訟', '司法', '條約', '公約',
    '法經', '秦簡', '漢簡', '唐律', '大明律', '大清律', '民法', '十二銅表法', '漢摩拉比',
    '烏爾納姆', '法家', '變法', '敕令', '詔書', '制度', '人權', '宣言', '議會',
    'law', 'legal', 'code', 'statute', 'constitution', 'judicial', 'justice', 'treaty',
    'edict', 'decree', 'rights', 'parliament', 'charter', 'penal', 'jurist',
  ],
  religion: [
    '宗教', '佛教', '道教', '儒教', '基督教', '伊斯蘭', '猶太', '印度教', '瑣羅亞斯德',
    '祆教', '景教', '摩尼教', '禪宗', '神話', '祭祀', '占卜', '甲骨', '神廟', '石窟',
    '莫高窟', '雲岡', '龍門', '白馬寺', '佛經', '譯經', '玄奘', '法顯', '鑑真', '傳教',
    '信仰', '教會', '聖殿', '清真寺', '修道院', '宗教改革', '十字軍',
    'religion', 'buddhis', 'daois', 'taois', 'christian', 'islam', 'muslim', 'jewish',
    'hindu', 'zoroastrian', 'temple', 'grotto', 'monk', 'sutra', 'church', 'mosque',
    'divination', 'sacrifice', 'sacred', 'myth', 'reformation', 'crusade',
  ],
  arts: [
    '文學', '詩', '詩經', '楚辭', '離騷', '樂府', '漢賦', '唐詩', '宋詞', '元曲', '小說',
    '書法', '繪畫', '壁畫', '雕塑', '青銅器', '編鐘', '音樂', '樂律', '戲劇', '悲劇',
    '史詩', '荷馬', '陶瓷', '瓷器', '青瓷', '唐三彩', '漆器', '玉器', '建築', '美學',
    '金石', '碑銘', '文藝復興', '交響樂', '電影',
    'art', 'literature', 'poetry', 'poem', 'epic', 'drama', 'tragedy', 'calligraphy',
    'painting', 'mural', 'fresco', 'sculpture', 'bronze', 'music', 'bell', 'ceramic',
    'porcelain', 'lacquer', 'jade', 'architecture', 'aesthetic', 'renaissance', 'novel',
  ],
  environment: [
    '治水', '洪水', '大禹', '水利', '運河', '都江堰', '鄭國渠', '靈渠', '黃河', '長江',
    '尼羅河', '灌溉', '水壩', '旱災', '饑荒', '氣候', '火山', '地震', '瘟疫', '疫病',
    '黑死病', '安東尼瘟疫', '天花', '流感', '環保', '生態', '農耕', '稻作', '粟作',
    '馴化', '森林', '能源', '碳排放', '暖化',
    'flood', 'hydraulic', 'canal', 'irrigation', 'dam', 'drought', 'famine', 'climate',
    'volcan', 'earthquake', 'plague', 'epidemic', 'pandemic', 'smallpox', 'ecology',
    'environment', 'river', 'domestication', 'warming', 'pollution',
  ],
};
function matchesEntryCategory(entry, categoryKey) {
  if (!categoryKey || categoryKey === 'all') return true;
  if (Array.isArray(entry.categories) && entry.categories.includes(categoryKey)) {
    return true;
  }
  const kwList = TOPIC_KEYWORDS[categoryKey];
  if (!kwList) return false;

  const parts = [
    entry.dynasty?.zh,
    entry.dynasty?.en,
    entry.china?.title?.zh,
    entry.china?.title?.en,
    entry.china?.detail?.zh,
    entry.china?.detail?.en,
    entry.global?.title?.zh,
    entry.global?.title?.en,
    entry.global?.detail?.zh,
    entry.global?.detail?.en,
    entry.impact?.zh,
    entry.impact?.en,
    entry.evidence?.zh,
    entry.evidence?.en,
  ];
  if (Array.isArray(entry.china?.keywords)) {
    entry.china.keywords.forEach((k) => parts.push(k.label?.zh, k.label?.en));
  }
  if (Array.isArray(entry.global?.keywords)) {
    entry.global.keywords.forEach((k) => parts.push(k.label?.zh, k.label?.en));
  }

  const haystack = parts.filter(Boolean).join(' ').toLowerCase();
  return kwList.some((kw) => haystack.includes(kw));
}

function matchesSearchIndexCategory(item, categoryKey) {
  if (!categoryKey || categoryKey === 'all') return true;
  if (Array.isArray(item.categories) && item.categories.includes(categoryKey)) {
    return true;
  }
  const kwList = TOPIC_KEYWORDS[categoryKey];
  if (!kwList) return false;

  const haystack = [
    item.title?.zh,
    item.title?.en,
    item.globalTitle?.zh,
    item.globalTitle?.en,
    item.dynasty?.zh,
    item.dynasty?.en,
    item.snippet?.zh,
    item.snippet?.en,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  return kwList.some((kw) => haystack.includes(kw));
}

const CHIP_COLOR_THEMES = [
  'bg-rose-100 hover:bg-rose-200 dark:bg-rose-900/75 dark:hover:bg-rose-800/85 text-rose-950 dark:text-rose-100 border-b-2 border-rose-400 dark:border-rose-600',
  'bg-amber-100 hover:bg-amber-200 dark:bg-amber-900/75 dark:hover:bg-amber-800/85 text-amber-950 dark:text-amber-100 border-b-2 border-amber-400 dark:border-amber-600',
  'bg-emerald-100 hover:bg-emerald-200 dark:bg-emerald-900/75 dark:hover:bg-emerald-800/85 text-emerald-950 dark:text-emerald-100 border-b-2 border-emerald-400 dark:border-emerald-600',
  'bg-sky-100 hover:bg-sky-200 dark:bg-sky-900/75 dark:hover:bg-sky-800/85 text-sky-950 dark:text-sky-100 border-b-2 border-sky-400 dark:border-sky-600',
  'bg-violet-100 hover:bg-violet-200 dark:bg-violet-900/75 dark:hover:bg-violet-800/85 text-violet-950 dark:text-violet-100 border-b-2 border-violet-400 dark:border-violet-600',
  'bg-fuchsia-100 hover:bg-fuchsia-200 dark:bg-fuchsia-900/75 dark:hover:bg-fuchsia-800/85 text-fuchsia-950 dark:text-fuchsia-100 border-b-2 border-fuchsia-400 dark:border-fuchsia-600',
  'bg-orange-100 hover:bg-orange-200 dark:bg-orange-900/75 dark:hover:bg-orange-800/85 text-orange-950 dark:text-orange-100 border-b-2 border-orange-400 dark:border-orange-600',
  'bg-teal-100 hover:bg-teal-200 dark:bg-teal-900/75 dark:hover:bg-teal-800/85 text-teal-950 dark:text-teal-100 border-b-2 border-teal-400 dark:border-teal-600',
];

const PERSON_CHIP_STYLE =
  'bg-amber-200/90 hover:bg-amber-300 dark:bg-amber-800/80 dark:hover:bg-amber-700/90 text-amber-950 dark:text-amber-100 border-b-2 border-amber-500 dark:border-amber-500';

const PEOPLE_HINTS = [
  '畢昇', '沈括', '王安石', '蘇軾', '王禎', '蔡倫', '張衡', '孔子', '老子', '莊子',
  '孟子', '荀子', '韓非', '司馬遷', '班固', '王羲之', '顏真卿', '李白', '杜甫', '武則天',
  '秦始皇', '漢武帝', '唐太宗', '宋太祖', '成吉思汗', '忽必烈', '朱元璋', '康熙', '乾隆',
  '鄧小平', '孫中山', '毛澤東', '曹雪芹', '關漢卿', '湯顯祖', '鄭和', '徐光啟', '宋應星',
  'bi sheng', 'shen kuo', 'wang anshi', 'su shi', 'wang zhen', 'confucius', 'laozi',
  'zhuangzi', 'mencius', 'xunzi', 'han fei', 'sima qian', 'cai lun', 'zhang heng',
  'zheng he', 'genghis', 'kublai', 'napoleon', 'caesar', 'aristotle', 'plato', 'socrates',
];

function getChipStyle(kw, fallbackIdx, sidePrefix = 'cn') {
  const labelZh = (kw?.label?.zh || '').toLowerCase();
  const labelEn = (kw?.label?.en || '').toLowerCase();
  const wikiZh = (kw?.wiki?.zh || '').toLowerCase();
  const wikiEn = (kw?.wiki?.en || '').toLowerCase();
  const combined = `${labelZh} ${labelEn} ${wikiZh} ${wikiEn}`;

  if (PEOPLE_HINTS.some((h) => combined.includes(h.toLowerCase()))) {
    return PERSON_CHIP_STYLE;
  }

  let hash = sidePrefix === 'gl' ? 3 : 0;
  for (let i = 0; i < combined.length; i += 1) {
    hash = (hash * 31 + combined.charCodeAt(i)) % 997;
  }
  const paletteIdx = (hash + fallbackIdx) % CHIP_COLOR_THEMES.length;
  return CHIP_COLOR_THEMES[paletteIdx];
}

const SPINE_CAT_STYLES = {
  politics: 'bg-[#E21B3C] text-white border border-[#9E1028]',
  war: 'bg-[#D89E00] text-[#1E1400] border border-[#946B00]',
  economy: 'bg-[#26890C] text-white border border-[#185C06]',
  culture: 'bg-[#1368CE] text-white border border-[#0B4285]',
  science: 'bg-[#0AA3A3] text-white border border-[#066B6B]',
  society: 'bg-[#EA580C] text-white border border-[#9A3412]',
  law: 'bg-[#4F46E5] text-white border border-[#312E81]',
  religion: 'bg-[#DB2777] text-white border border-[#831843]',
  arts: 'bg-[#C026D3] text-white border border-[#701A75]',
  environment: 'bg-[#059669] text-white border border-[#065F46]',
};

const SPINE_FIGURE_STYLES = [
  'bg-amber-300/95 hover:bg-amber-200 text-[#1E1400] border border-amber-500',
  'bg-sky-200/95 hover:bg-sky-100 text-[#0C4A6E] border border-sky-400',
  'bg-emerald-200/95 hover:bg-emerald-100 text-[#064E3B] border border-emerald-400',
  'bg-rose-200/95 hover:bg-rose-100 text-[#4C0519] border border-rose-400',
  'bg-fuchsia-200/95 hover:bg-fuchsia-100 text-[#4A044E] border border-fuchsia-400',
  'bg-teal-200/95 hover:bg-teal-100 text-[#042F2E] border border-teal-400',
];

const RELATED_FALLBACK_TITLES = {
  'p1-1': { zh: '黃河粟作與長江稻作農業起源', en: 'Millet & Rice Domestication in China' },
  'p1-2': { zh: '甲骨文成熟與青銅禮器文明', en: 'Oracle Bone Script & Bronze Rituals' },
  'p1-3': { zh: '「家天下」世襲王權確立', en: 'Hereditary Monarchy & Early Warfare' },
  'p1-4': { zh: '塊范法青銅鑄造與陰陽合曆', en: 'Piece-Mold Bronze & Lunisolar Calendar' },
  'p1-5': { zh: '雙馬戰車普及與最早日月食紀錄', en: 'Chariot Warfare & Eclipse Records' },
  'p1-6': { zh: '牧野之戰克商、分封制與天命觀', en: 'Battle of Muye & Mandate of Heaven' },
  'p1-44': { zh: '良渚水壩與大禹治水', en: 'Liangzhu Dams & Flood Control' },
  'p1-49': { zh: '賈湖古酒與青銅酒禮', en: 'Jiahu Brew & Ritual Wine Vessels' },
  'p2-1': { zh: '諸子百家爭鳴與商鞅變法', en: 'Hundred Schools & Legalist Reforms' },
  'p2-2': { zh: '春秋五霸、城濮之戰與吳越爭霸', en: 'Five Hegemons & Battle of Chengpu' },
  'p2-3': { zh: '生鐵冶煉、牛耕普及與貨幣興起', en: 'Cast-Iron Plows & Bronze Coinage' },
  'p2-4': { zh: '鑄刑書、法經與戰國變法圖強', en: 'Written Law Codes & State Reforms' },
  'p2-5': { zh: '《孫子兵法》、胡服騎射與長平之戰', en: 'The Art of War & Battle of Changping' },
  'p2-6': { zh: '都江堰、鄭國渠與《墨經》科學', en: 'Dujiangyan Canal & Mohist Science' },
};

function getRelatedLabel(relId, relItem, lang) {
  if (relItem?.title?.[lang]) return relItem.title[lang];
  if (relItem?.title?.zh || relItem?.title?.en) {
    return lang === 'zh' ? relItem.title.zh : relItem.title.en;
  }
  const fallback = RELATED_FALLBACK_TITLES[relId];
  if (fallback) return lang === 'zh' ? fallback.zh : fallback.en;
  return lang === 'zh' ? '相關歷史條目' : 'Related History Entry';
}

const MODERN_DEEP_DIVE_IDS = new Set([
  'republican-era',
  'wwii-coldwar',
  'reform-globalization',
  'ai-tech-frontier',
]);

const FALLBACK_MANIFEST = {
  defaultEra: 'p1',
  eras: [
    { id: 'p1', num: '01', zh: '史前與夏商周', en: 'Prehistory & Three Dynasties', file: '/data/history/p1.json', defaultDeepDive: 'xia' },
    { id: 'p2', num: '02', zh: '春秋戰國', en: 'Spring & Autumn / Warring States', file: '/data/history/p2.json', defaultDeepDive: 'eastern-zhou' },
    { id: 'p3', num: '03', zh: '秦漢帝國', en: 'Qin & Han Empires', file: '/data/history/p3.json', defaultDeepDive: 'han' },
    { id: 'p4', num: '04', zh: '魏晉南北朝與隋唐', en: 'Division, Sui & Tang', file: '/data/history/p4.json', defaultDeepDive: 'tang' },
    { id: 'p5', num: '05', zh: '宋遼夏金元', en: 'Song, Liao, Jin & Yuan', file: '/data/history/p5.json', defaultDeepDive: null },
    { id: 'p6', num: '06', zh: '明朝與大航海', en: 'Ming Dynasty & Age of Sail', file: '/data/history/p6.json', defaultDeepDive: 'ming' },
    { id: 'p7', num: '07', zh: '清朝盛世與危機', en: 'High Qing & 19th-Century Crisis', file: '/data/history/p7.json', defaultDeepDive: 'qing' },
    { id: 'p8', num: '08', zh: '辛亥革命與民國', en: '1911 Revolution & Republican Era', file: '/data/history/p8.json', defaultDeepDive: null },
    { id: 'p9', num: '09', zh: '抗戰與冷戰初期', en: 'WWII & Early Cold War', file: '/data/history/p9.json', defaultDeepDive: null },
    { id: 'p10', num: '10', zh: '改革開放與全球化', en: 'Reform, Opening & Globalization', file: '/data/history/p10.json', defaultDeepDive: null },
    { id: 'p11', num: '11', zh: '數碼與人工智能時代', en: 'Digital & AI Era', file: '/data/history/p11.json', defaultDeepDive: null },
  ],
  deepDives: [],
};

function getInitial3hkTheme() {
  if (typeof window === 'undefined') return false;
  try {
    const saved = window.localStorage.getItem('theme');
    if (saved === 'dark') return true;
    if (saved === 'light') return false;
  } catch {
    // Ignore storage errors in Safari Private Mode / restricted WebViews
  }
  return (
    document.documentElement.classList.contains('dark') ||
    (typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches)
  );
}

function formatYearNum(year, lang) {
  if (typeof year !== 'number' || Number.isNaN(year)) return '';
  if (year < 0) {
    const abs = Math.abs(year).toLocaleString();
    return lang === 'zh' ? `前 ${abs} 年` : `${abs} BCE`;
  }
  return lang === 'zh' ? `${year} 年` : `${year} CE`;
}

function formatYearSpan(firstYear, lastYear, lang) {
  if (typeof firstYear !== 'number') return '';
  if (typeof lastYear !== 'number' || firstYear === lastYear) {
    return formatYearNum(firstYear, lang);
  }
  return `${formatYearNum(firstYear, lang)} – ${formatYearNum(lastYear, lang)}`;
}

async function fetchExactWikiSummary(slug, lang, signal) {
  if (lang === 'en') {
    const res = await fetch(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(slug)}`,
      { signal }
    );
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (data.type === 'https://mediawiki.org/wiki/HyperSwitch/errors/not_found') {
      throw new Error('Article not found');
    }
    return {
      title: data.title,
      subtitle: data.description || '',
      paragraphs: (data.extract || '').split('\n').map((p) => p.trim()).filter(Boolean),
      thumbnail: data.thumbnail?.source || null,
      url:
        data.content_urls?.desktop?.page ||
        `https://en.wikipedia.org/wiki/${encodeURIComponent(slug)}`,
    };
  }

  const params = new URLSearchParams({
    action: 'query',
    format: 'json',
    origin: '*',
    variant: 'zh-hk',
    prop: 'extracts|pageimages|info',
    inprop: 'url',
    exintro: '1',
    explaintext: '1',
    pithumbsize: '600',
    redirects: '1',
    titles: slug,
  });

  const res = await fetch(`https://zh.wikipedia.org/w/api.php?${params.toString()}`, { signal });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const json = await res.json();
  const pages = json?.query?.pages || {};
  const page = Object.values(pages)[0];

  if (!page || page.missing) throw new Error('Article not found');

  return {
    title: page.title,
    subtitle: '',
    paragraphs: (page.extract || '').split('\n').map((p) => p.trim()).filter(Boolean),
    thumbnail: page.thumbnail?.source || null,
    url: page.fullurl || `https://zh.wikipedia.org/zh-hk/${encodeURIComponent(slug)}`,
  };
}

async function searchBestWikiTitle(query, lang, signal) {
  const host = lang === 'en' ? 'en.wikipedia.org' : 'zh.wikipedia.org';
  const params = new URLSearchParams({
    action: 'opensearch',
    format: 'json',
    origin: '*',
    limit: '1',
    namespace: '0',
    search: query,
  });
  const res = await fetch(`https://${host}/w/api.php?${params.toString()}`, { signal });
  if (!res.ok) return null;
  const data = await res.json();
  return Array.isArray(data?.[1]) && data[1][0] ? data[1][0] : null;
}

async function fetchWikipediaSummary(target, lang, signal) {
  const wikiObj = target?.wiki || target;
  const labelObj = target?.label || {};

  const rawSlug =
    (wikiObj?.[lang] && String(wikiObj[lang]).trim()) ||
    (wikiObj?.zh && String(wikiObj.zh).trim()) ||
    (wikiObj?.en && String(wikiObj.en).trim()) ||
    '';

  let slug = rawSlug;
  if (slug.includes('%')) {
    try {
      slug = decodeURIComponent(slug);
    } catch {
      // Keep original slug if decode fails
    }
  }
  slug = slug.replace(/\s+/g, '_');

  // Step 1: Try exact slug first
  if (slug) {
    try {
      return await fetchExactWikiSummary(slug, lang, signal);
    } catch (err) {
      if (err?.name === 'AbortError') throw err;
      // Fall through to Wikipedia opensearch
    }
  }

  // Step 2: Fallback to Wikipedia Opensearch using the display label (or cleaned slug)
  const searchQuery =
    (labelObj?.[lang] && String(labelObj[lang]).trim()) ||
    slug.replace(/_/g, ' ') ||
    (labelObj?.zh && String(labelObj.zh).trim()) ||
    (labelObj?.en && String(labelObj.en).trim());

  if (!searchQuery) throw new Error('Missing Wikipedia slug');

  const bestTitle = await searchBestWikiTitle(searchQuery, lang, signal);
  if (!bestTitle) throw new Error('Article not found');

  const result = await fetchExactWikiSummary(bestTitle.replace(/\s+/g, '_'), lang, signal);
  return { ...result, isFallback: true };
}

export default function HistoryTimeline() {
  const [lang, setLang] = useState('zh');
  const [darkMode, setDarkMode] = useState(getInitial3hkTheme);

  // Manifest & Lazy Slice Cache
  const [manifest, setManifest] = useState(null);
  const [selectedEraId, setSelectedEraId] = useState('p1');
  const [activeDeepDiveId, setActiveDeepDiveId] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortAsc, setSortAsc] = useState(true);
  const [sliceEntries, setSliceEntries] = useState([]);
  const [sliceLoading, setSliceLoading] = useState(true);
  const [sliceError, setSliceError] = useState(null);
  const sliceCacheRef = useRef(new Map());

  // Jump-to-Entry Highlight State
  const [pendingScrollId, setPendingScrollId] = useState(null);
  const [highlightedEntryId, setHighlightedEntryId] = useState(null);

  // Global Search Index State
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchScope, setSearchScope] = useState('all');
  const [searchCategory, setSearchCategory] = useState('all');
  const [searchIndex, setSearchIndex] = useState(null);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState(null);
  const searchInputRef = useRef(null);

  // Figures Index Drawer State
  const [figuresOpen, setFiguresOpen] = useState(false);
  const [figuresQuery, setFiguresQuery] = useState('');
  const [figuresEraFilter, setFiguresEraFilter] = useState('all');
  const [figuresSortBy, setFiguresSortBy] = useState('count');
  const [figuresIndex, setFiguresIndex] = useState(null);
  const [figuresLoading, setFiguresLoading] = useState(false);
  const [figuresError, setFiguresError] = useState(null);
  const [expandedFigureId, setExpandedFigureId] = useState(null);
  const [figuresLimit, setFiguresLimit] = useState(60);

  // Right-hand Wikipedia Drawer State
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeWikiTarget, setActiveWikiTarget] = useState(null);
  const [wikiData, setWikiData] = useState(null);
  const [wikiLoading, setWikiLoading] = useState(false);
  const [wikiError, setWikiError] = useState(null);
  const wikiCacheRef = useRef(new Map());

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem('theme', darkMode ? 'dark' : 'light');
    } catch {
      // Ignore storage errors in restricted browsing modes
    }
  }, [darkMode]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        if (drawerOpen) setDrawerOpen(false);
        else if (searchOpen) setSearchOpen(false);
        else if (figuresOpen) setFiguresOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen, searchOpen, figuresOpen]);

  useEffect(() => {
    const anyModalOpen = drawerOpen || searchOpen || figuresOpen;
    document.body.style.overflow = anyModalOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [drawerOpen, searchOpen, figuresOpen]);

  // 1. Load tiny manifest.json first (with fallback to built-in eras if unavailable)
  useEffect(() => {
    let cancelled = false;
    fetch('/data/history/manifest.json')
      .then((res) => {
        if (!res.ok) throw new Error(`Manifest HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        if (!cancelled) {
          setManifest(data && Array.isArray(data.eras) && data.eras.length > 0 ? data : FALLBACK_MANIFEST);
          if (data?.defaultEra) setSelectedEraId(data.defaultEra);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setManifest(FALLBACK_MANIFEST);
          setSelectedEraId(FALLBACK_MANIFEST.defaultEra);
          setSliceLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const eras = manifest?.eras || [];
  const deepDiveList = manifest?.deepDives || [];
  const eraMap = useMemo(() => {
    const map = {};
    eras.forEach((e) => {
      map[e.id] = e;
    });
    return map;
  }, [eras]);

  const deepDiveMap = useMemo(() => {
    const map = {};
    deepDiveList.forEach((dd) => {
      map[dd.id] = dd;
    });
    return map;
  }, [deepDiveList]);

  const ensureSearchIndex = useCallback(async () => {
    if (searchIndex || searchLoading) return;
    const url = manifest?.indexes?.search || '/data/history/search-index.json';
    setSearchLoading(true);
    setSearchError(null);
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status} loading search index`);
      const data = await res.json();
      setSearchIndex(data);
    } catch (err) {
      setSearchError(err.message);
    } finally {
      setSearchLoading(false);
    }
  }, [manifest, searchIndex, searchLoading]);

  const ensureFiguresIndex = useCallback(async () => {
    if (figuresIndex || figuresLoading) return;
    const url = manifest?.indexes?.figures || '/data/history/figures-index.json';
    setFiguresLoading(true);
    setFiguresError(null);
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status} loading figures index`);
      const data = await res.json();
      setFiguresIndex(data);
    } catch (err) {
      setFiguresError(err.message);
    } finally {
      setFiguresLoading(false);
    }
  }, [manifest, figuresIndex, figuresLoading]);

  useEffect(() => {
    if (!manifest || sliceLoading || searchIndex || searchLoading || searchError) return;
    const timer = setTimeout(() => {
      ensureSearchIndex();
    }, 600);
    return () => clearTimeout(timer);
  }, [manifest, sliceLoading, searchIndex, searchLoading, searchError, ensureSearchIndex]);

  useEffect(() => {
    if (!searchOpen) return;
    ensureSearchIndex();
    const timer = setTimeout(() => searchInputRef.current?.focus(), 60);
    return () => clearTimeout(timer);
  }, [searchOpen, ensureSearchIndex]);

  useEffect(() => {
    if (figuresOpen) {
      ensureFiguresIndex();
      ensureSearchIndex();
    }
  }, [figuresOpen, ensureFiguresIndex, ensureSearchIndex]);

  const searchIndexEntries = useMemo(() => {
    if (Array.isArray(searchIndex?.entries)) return searchIndex.entries;
    if (Array.isArray(searchIndex?.items)) return searchIndex.items;
    return [];
  }, [searchIndex]);

  const searchIndexMap = useMemo(() => {
    const map = {};
    searchIndexEntries.forEach((it) => {
      if (it?.id) map[it.id] = it;
    });
    return map;
  }, [searchIndexEntries]);

  const fetchJsonSlice = useCallback(async (fileUrl) => {
    if (sliceCacheRef.current.has(fileUrl)) {
      return sliceCacheRef.current.get(fileUrl);
    }
    const res = await fetch(fileUrl);
    if (!res.ok) throw new Error(`HTTP ${res.status} loading ${fileUrl}`);
    const data = await res.json();
    const entries = data.entries || [];
    sliceCacheRef.current.set(fileUrl, entries);
    return entries;
  }, []);

  // 2. Fetch active Era or Deep-Dive JSON slice on demand
  useEffect(() => {
    if (!manifest) return;
    let cancelled = false;
    setSliceLoading(true);
    setSliceError(null);

    async function loadActiveView() {
      try {
        if (activeDeepDiveId && deepDiveMap[activeDeepDiveId]) {
          const dd = deepDiveMap[activeDeepDiveId];
          const entries = await fetchJsonSlice(dd.file);
          if (!cancelled) {
            setSliceEntries(entries);
            setSliceLoading(false);
          }
          return;
        }

        if (selectedEraId === 'all') {
          const allLists = await Promise.all(
            eras.map(async (era) => {
              const items = await fetchJsonSlice(era.file);
              return items.map((entry) => ({
                ...entry,
                eraId: era.id,
                deepDiveId: entry.deepDiveId || era.defaultDeepDive || null,
              }));
            })
          );
          if (!cancelled) {
            setSliceEntries(allLists.flat());
            setSliceLoading(false);
          }
          return;
        }

        const era = eras.find((e) => e.id === selectedEraId) || eras[0];
        if (!era) {
          if (!cancelled) {
            setSliceEntries([]);
            setSliceLoading(false);
          }
          return;
        }

        const items = await fetchJsonSlice(era.file);
        if (!cancelled) {
          setSliceEntries(
            items.map((entry) => ({
              ...entry,
              eraId: era.id,
              deepDiveId: entry.deepDiveId || era.defaultDeepDive || null,
            }))
          );
          setSliceLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          setSliceError(err.message);
          setSliceLoading(false);
        }
      }
    }

    loadActiveView();
    return () => {
      cancelled = true;
    };
  }, [manifest, selectedEraId, activeDeepDiveId, eras, deepDiveMap, fetchJsonSlice]);

  useEffect(() => {
    if (!pendingScrollId || sliceLoading) return;
    let clearHighlightTimer = null;
    const targetId = pendingScrollId;
    const timer = setTimeout(() => {
      const el = document.getElementById(`entry-${targetId}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setHighlightedEntryId(targetId);
        clearHighlightTimer = setTimeout(() => {
          setHighlightedEntryId((curr) => (curr === targetId ? null : curr));
        }, 2800);
      }
      setPendingScrollId(null);
    }, 80);
    return () => {
      clearTimeout(timer);
      if (clearHighlightTimer) clearTimeout(clearHighlightTimer);
    };
  }, [pendingScrollId, sliceLoading, sliceEntries]);

  // 3. Fetch Wikipedia summary with AbortController & in-memory cache
  useEffect(() => {
    if (!drawerOpen || !activeWikiTarget) return;
    const wikiObj = activeWikiTarget?.wiki || activeWikiTarget;
    const cacheKey = `${lang}:${wikiObj?.[lang] || wikiObj?.zh || wikiObj?.en || ''}:${activeWikiTarget?.label?.[lang] || ''}`;
    if (wikiCacheRef.current.has(cacheKey)) {
      setWikiData(wikiCacheRef.current.get(cacheKey));
      setWikiError(null);
      setWikiLoading(false);
      return;
    }

    const controller = new AbortController();
    setWikiLoading(true);
    setWikiError(null);

    fetchWikipediaSummary(activeWikiTarget, lang, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) {
          wikiCacheRef.current.set(cacheKey, result);
          setWikiData(result);
          setWikiLoading(false);
        }
      })
      .catch((err) => {
        if (err?.name === 'AbortError' || controller.signal.aborted) return;
        setWikiError(err?.message || 'Failed to load Wikipedia summary');
        setWikiLoading(false);
      });

    return () => {
      controller.abort();
    };
  }, [drawerOpen, activeWikiTarget, lang]);

  const handleOpenWiki = useCallback((item) => {
    setActiveWikiTarget(item);
    setDrawerOpen(true);
  }, []);

  const handleCardWikiClick = (sideData) => {
    if (!sideData) return;
    const primaryKeyword =
      Array.isArray(sideData.keywords) && sideData.keywords.length > 0
        ? sideData.keywords[0]
        : null;
    handleOpenWiki(
      primaryKeyword || {
        label: sideData.title,
        wiki: sideData.wiki || sideData.title,
      }
    );
  };

  const jumpToEntry = useCallback(
    (target) => {
      if (!target) return;
      const entryId = target.entryId || target.id;
      const resolved =
        target.sliceType || target.scope ? target : searchIndexMap[entryId] || target;
      const itemType = resolved?.sliceType || resolved?.scope;
      const ddId =
        resolved?.deepDiveId || (itemType === 'deepDive' ? resolved?.sliceId : null);

      setSearchOpen(false);
      setFiguresOpen(false);
      setSelectedCategory('all');

      if (itemType === 'deepDive' && ddId) {
        setActiveDeepDiveId(ddId);
        if (resolved.eraId) setSelectedEraId(resolved.eraId);
      } else if (resolved?.eraId) {
        setActiveDeepDiveId(null);
        setSelectedEraId(resolved.eraId);
      } else if (entryId) {
        const eraMatch = entryId.match(/^(p\d+)-/);
        const ddMatch = entryId.match(/^dd-(.+)-\d+$/);
        if (eraMatch) {
          setActiveDeepDiveId(null);
          setSelectedEraId(eraMatch[1]);
        } else if (ddMatch && deepDiveMap[ddMatch[1]]) {
          setActiveDeepDiveId(ddMatch[1]);
        }
      }

      if (entryId) {
        setPendingScrollId(entryId);
      }
    },
    [searchIndexMap, deepDiveMap]
  );

  const displayedEntries = useMemo(() => {
    const filtered = sliceEntries.filter((entry) =>
      matchesEntryCategory(entry, selectedCategory)
    );

    return [...filtered].sort((a, b) => {
      const ya = typeof a.sortYear === 'number' ? a.sortYear : 0;
      const yb = typeof b.sortYear === 'number' ? b.sortYear : 0;
      return sortAsc ? ya - yb : yb - ya;
    });
  }, [sliceEntries, selectedCategory, sortAsc]);

  const searchResults = useMemo(() => {
    if (searchIndexEntries.length === 0) return [];
    const q = searchQuery.trim().toLowerCase();
    return searchIndexEntries
      .filter((item) => {
        const itemScope = item.sliceType || item.scope;
        if (searchScope !== 'all' && itemScope !== searchScope) return false;
        if (!matchesSearchIndexCategory(item, searchCategory)) return false;
        if (!q) return true;

        const haystack = [
          item.title?.zh,
          item.title?.en,
          item.chinaTitle?.zh,
          item.chinaTitle?.en,
          item.globalTitle?.zh,
          item.globalTitle?.en,
          item.dynasty?.zh,
          item.dynasty?.en,
          item.year?.zh,
          item.year?.en,
          item.snippet?.zh,
          item.snippet?.en,
          ...(item.keywords?.zh || []),
          ...(item.keywords?.en || []),
          ...(item.figures?.zh || []),
          ...(item.figures?.en || []),
          ...(item.locations?.zh || []),
          ...(item.locations?.en || []),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();

        return haystack.includes(q);
      })
      .slice(0, 60);
  }, [searchIndexEntries, searchQuery, searchScope, searchCategory]);

  const filteredFigures = useMemo(() => {
    if (!figuresIndex?.figures) return [];
    const q = figuresQuery.trim().toLowerCase();
    const list = figuresIndex.figures.filter((fig) => {
      if (figuresEraFilter !== 'all' && !(fig.eraIds || []).includes(figuresEraFilter)) {
        return false;
      }
      if (!q) return true;
      const zh = (fig.label?.zh || '').toLowerCase();
      const en = (fig.label?.en || '').toLowerCase();
      return zh.includes(q) || en.includes(q);
    });

    if (figuresSortBy === 'year') {
      return [...list].sort((a, b) => (a.firstYear ?? 9999) - (b.firstYear ?? 9999));
    }
    return [...list].sort((a, b) => (b.count || 0) - (a.count || 0));
  }, [figuresIndex, figuresQuery, figuresEraFilter, figuresSortBy]);

  const activeDeepDive = activeDeepDiveId ? deepDiveMap[activeDeepDiveId] : null;
  const isModernDeepDive = activeDeepDiveId ? MODERN_DEEP_DIVE_IDS.has(activeDeepDiveId) : false;

  return (
    <div className="min-h-screen flex flex-col bg-[#F3F0FA] dark:bg-[#190F33] text-slate-900 dark:text-slate-100 transition-colors">
      {/* Top App Bar */}
      <header className="sticky top-0 z-30 bg-[#46178F] dark:bg-[#250B4D] text-white border-b-4 border-[#2D0E5E] shadow-lg">
        <div className="max-w-[1600px] mx-auto px-3 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <a
              href="https://history.3hk.fyi"
              className="shrink-0 inline-flex items-center gap-2 px-2.5 py-1 rounded-xl bg-[#2D0E5E] hover:bg-[#3A1378] text-[#FACC15] font-black tracking-tight text-xs sm:text-sm border-2 border-[#EAB308]/80 border-b-[3px] active:translate-y-0.5 transition-all shadow"
              title="history.3hk.fyi"
            >
              <h1>History</h1>
              <h3>.3hk.fyi</h3>
            </a>
            <div>
              <h1 className="text-base sm:text-xl font-black tracking-tight flex items-center gap-1.5">
                <span>{lang === 'zh' ? '中外歷史同步年表' : 'China & World Synchronized History'}</span>
              </h1>
              <p className="text-[11px] sm:text-xs text-purple-200 hidden sm:block">
                {lang === 'zh'
                  ? '史前 10,000 BCE – Today｜點擊卡片、地點或關鍵詞開啟維基解析，支援全庫檢索與人物索引'
                  : '10,000 BCE – Today | Live Wikipedia insights, locations, search & figures index'}
              </p>
            </div>

          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-[#FACC15] hover:bg-[#FDE047] text-[#1E1400] font-black text-xs sm:text-sm border-b-[3px] border-[#A16207] active:translate-y-0.5 transition-all cursor-pointer"
              title={lang === 'zh' ? '搜尋全庫（⌘K / Ctrl+K）' : 'Search All Entries (⌘K / Ctrl+K)'}
            >
              <Search className="w-4 h-4 shrink-0" />
              <span className="hidden xs:inline sm:inline">
                {lang === 'zh' ? '全庫搜尋' : 'Search'}
              </span>
              <kbd className="hidden md:inline-block ml-1 px-1.5 py-0.5 text-[10px] rounded bg-[#1E1400]/15 font-mono">
                ⌘K
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => setFiguresOpen(true)}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-[#0AA3A3] hover:bg-[#0DB8B8] text-white font-bold text-xs sm:text-sm border-b-[3px] border-[#066B6B] active:translate-y-0.5 transition-all cursor-pointer"
            >
              <Users className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">
                {lang === 'zh' ? '人物索引' : 'Figures'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setLang((prev) => (prev === 'zh' ? 'en' : 'zh'))}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-[#1368CE] hover:bg-[#1976E8] text-white font-bold text-xs sm:text-sm border-b-[3px] border-[#0B4285] active:translate-y-0.5 transition-all cursor-pointer"
            >
              <Languages className="w-4 h-4" />
              <span>{lang === 'zh' ? 'EN' : '繁中'}</span>
            </button>

            <button
              type="button"
              onClick={() => setDarkMode((prev) => !prev)}
              className="p-2 rounded-xl bg-[#6B21A8] hover:bg-[#7E22CE] text-white border-b-[3px] border-[#3B0764] active:translate-y-0.5 transition-all cursor-pointer"
              aria-label="Toggle Dark Mode"
            >
              {darkMode ? <Sun className="w-4 h-4 text-[#FACC15]" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Colourful Era Tabs */}
        <div className="bg-[#2D0E5E] dark:bg-[#160630] border-t border-purple-700/60">
          <div className="max-w-[1600px] mx-auto px-3 sm:px-6 py-2 flex items-center gap-2 overflow-x-auto">
            {eras.map((era, idx) => {
              const tabTheme = ERA_TAB_PALETTE[idx % ERA_TAB_PALETTE.length];
              const isSelected = !activeDeepDiveId && selectedEraId === era.id;
              return (
                <button
                  key={era.id}
                  type="button"
                  onClick={() => {
                    setActiveDeepDiveId(null);
                    setSelectedEraId(era.id);
                  }}
                  className={`shrink-0 px-3 py-1.5 rounded-xl font-extrabold text-xs sm:text-sm border-b-[3px] shadow-xs transition-all cursor-pointer ${
                    isSelected ? tabTheme.active : tabTheme.idle
                  }`}
                >
                  <span className="opacity-85 mr-1">{era.num}.</span>
                  {lang === 'zh' ? era.zh : era.en}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => {
                setActiveDeepDiveId(null);
                setSelectedEraId('all');
              }}
              className={`shrink-0 px-3 py-1.5 rounded-xl font-black text-xs sm:text-sm border-b-[3px] transition-all cursor-pointer ${
                !activeDeepDiveId && selectedEraId === 'all'
                  ? 'bg-[#FACC15] text-[#1E1400] border-[#A16207] ring-2 ring-white scale-[1.02]'
                  : 'bg-[#EAB308]/90 hover:bg-[#FACC15] text-[#1E1400] border-[#A16207]'
              }`}
            >
              {lang === 'zh' ? '全部時代 (01–11)' : 'All Eras (01–11)'}
            </button>
          </div>
        </div>
      </header>

      {/* Sub-Bar: Dynasty & Modern Deep-Dive Sub-Pages + 10 Colourful Topic Filters */}
      <div className="bg-[#E9E2FA] dark:bg-[#231547] border-b border-purple-300/60 dark:border-purple-800/60">
        <div className="max-w-[1600px] mx-auto px-3 sm:px-6 py-2.5 space-y-2">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            <span className="shrink-0 text-xs font-black uppercase tracking-wider text-purple-900 dark:text-purple-200 flex items-center gap-1 mr-1">
              <Crown className="w-4 h-4 text-[#D89E00]" />
              {lang === 'zh' ? '帝王與專題年表：' : 'Deep-Dives:'}
            </span>
            {deepDiveList.map((dd) => {
              const active = activeDeepDiveId === dd.id;
              return (
                <button
                  key={dd.id}
                  type="button"
                  onClick={() => setActiveDeepDiveId(active ? null : dd.id)}
                  className={`shrink-0 px-2.5 py-1 rounded-lg font-bold text-xs border-b-[3px] transition-all cursor-pointer ${
                    active
                      ? 'bg-[#E21B3C] border-[#9E1028] text-white shadow ring-2 ring-[#FACC15]'
                      : `${dd.tabBg || 'bg-[#26890C]'} ${dd.tabBorder || 'border-[#185C06]'} text-white opacity-95 hover:opacity-100`
                  }`}
                >
                  {lang === 'zh' ? dd.title.zh : dd.title.en}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 overflow-x-auto py-0.5">
              {Object.entries(CATEGORY_META).map(([key, meta]) => {
                const active = selectedCategory === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSelectedCategory(key)}
                    className={`shrink-0 px-2.5 py-1 rounded-lg text-xs font-extrabold border-b-[2px] shadow-2xs transition-all cursor-pointer ${
                      active ? meta.active : meta.idle
                    }`}
                  >
                    {lang === 'zh' ? meta.zh : meta.en}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 text-xs text-purple-950 dark:text-purple-100 font-bold">
              <span>
                {lang === 'zh'
                  ? `顯示 ${displayedEntries.length} / ${sliceEntries.length} 條`
                  : `${displayedEntries.length} of ${sliceEntries.length} entries`}
              </span>
              <button
                type="button"
                onClick={() => setSortAsc((prev) => !prev)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0284C7] hover:bg-[#0EA5E9] text-white font-extrabold border-b-[2px] border-[#0369A1] shadow-2xs transition-all cursor-pointer"
                title={lang === 'zh' ? '切換年份排序' : 'Toggle Chronological Order'}
              >
                <ArrowUpDown className="w-3.5 h-3.5" />
                <span>
                  {sortAsc
                    ? lang === 'zh'
                      ? '古 → 今'
                      : 'Oldest First'
                    : lang === 'zh'
                      ? '今 → 古'
                      : 'Newest First'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Active Deep-Dive Banner */}
      {activeDeepDive && (
        <div className="max-w-[1600px] w-full mx-auto px-3 sm:px-6 pt-4">
          <div className="rounded-2xl bg-gradient-to-r from-[#26890C] via-[#0F766E] to-[#1368CE] text-white p-4 border-b-4 border-[#144706] shadow-md flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-black uppercase tracking-wider text-emerald-100 flex items-center gap-1.5">
                <Crown className="w-4 h-4 text-[#FACC15]" />
                <span>
                  {isModernDeepDive
                    ? lang === 'zh'
                      ? '現當代專題深潛與同期世界對照'
                      : 'Modern Era Deep-Dive & Global Synchrony'
                    : lang === 'zh'
                      ? '歷代帝王與同期世界對照專頁'
                      : 'Dynastic Rulers & Global Synchrony'}
                </span>
              </div>
              <h2 className="text-lg sm:text-2xl font-black mt-0.5">
                {lang === 'zh' ? activeDeepDive.title.zh : activeDeepDive.title.en}{' '}
                <span className="text-sm font-bold text-amber-200">
                  ({lang === 'zh' ? activeDeepDive.span.zh : activeDeepDive.span.en})
                </span>
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setActiveDeepDiveId(null)}
              className="px-3.5 py-2 rounded-xl bg-[#FACC15] hover:bg-[#FDE047] text-[#1E1400] font-black text-xs sm:text-sm border-b-[3px] border-[#A16207] cursor-pointer"
            >
              {lang === 'zh' ? '← 返回總年表' : '← Back to Main Timeline'}
            </button>
          </div>
        </div>
      )}

      {/* Main Three-Zone Synchronized Timeline */}
      <main className="flex-1 max-w-[1600px] w-full mx-auto px-3 sm:px-6 py-5">
        <div className="hidden lg:grid lg:grid-cols-[1fr_230px_1fr] gap-4 mb-4">
          <div className="rounded-xl bg-gradient-to-r from-[#E21B3C] to-[#BE123C] text-white px-4 py-2.5 font-black text-sm border-b-4 border-[#9E1028] flex items-center gap-2 shadow">
            <Landmark className="w-4 h-4" />
            <span>
              {lang === 'zh'
                ? '中國歷史進程（制度・事件・影響）'
                : 'Chinese History (Institutions, Events & Impact)'}
            </span>
          </div>
          <div className="rounded-xl bg-gradient-to-r from-[#46178F] to-[#6D28D9] text-white px-3 py-2.5 font-black text-sm border-b-4 border-[#2D0E5E] text-center shadow">
            {lang === 'zh' ? '朝代與紀年軸' : 'Dynasty & Era Spine'}
          </div>
          <div className="rounded-xl bg-gradient-to-r from-[#1368CE] to-[#0284C7] text-white px-4 py-2.5 font-black text-sm border-b-4 border-[#0B4285] flex items-center gap-2 shadow">
            <Globe className="w-4 h-4" />
            <span>
              {lang === 'zh'
                ? '同期世界歷史（文明・轉折・史證）'
                : 'Concurrent World History (Civilizations & Evidence)'}
            </span>
          </div>
        </div>

        {sliceLoading && (
          <div className="flex items-center justify-center py-16 text-purple-800 dark:text-purple-200 gap-2.5 font-bold">
            <Loader2 className="w-6 h-6 animate-spin" />
            <span>{lang === 'zh' ? '正在載入歷史年表資料…' : 'Loading history data slice…'}</span>
          </div>
        )}

        {!sliceLoading && sliceError && (
          <div className="rounded-xl bg-rose-100 dark:bg-rose-950/60 border border-rose-400 p-4 text-rose-900 dark:text-rose-200 flex items-center gap-2.5">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span className="text-sm font-bold">{sliceError}</span>
          </div>
        )}

        {!sliceLoading && !sliceError && displayedEntries.length === 0 && (
          <div className="rounded-2xl bg-white/80 dark:bg-[#251748] border-2 border-purple-200 dark:border-purple-800 p-8 text-center">
            <p className="font-bold text-slate-700 dark:text-slate-200">
              {lang === 'zh'
                ? '目前篩選條件下沒有符合的條目。'
                : 'No entries match the current filters.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('all');
              }}
              className="mt-3 px-4 py-1.5 rounded-xl bg-[#46178F] text-white text-xs font-bold cursor-pointer"
            >
              {lang === 'zh' ? '重設篩選' : 'Reset Filters'}
            </button>
          </div>
        )}

        {!sliceLoading && !sliceError && displayedEntries.length > 0 && (
          <div className="space-y-5">
            {displayedEntries.map((item, idx) => {
              const spineStyle = SPINE_PALETTE[idx % SPINE_PALETTE.length];
              const chinaTheme = CHINA_CARD_THEMES[idx % CHINA_CARD_THEMES.length];
              const globalTheme = GLOBAL_CARD_THEMES[idx % GLOBAL_CARD_THEMES.length];
              const isHighlighted = highlightedEntryId === item.id;
              const impactText = lang === 'zh' ? item.impact?.zh : item.impact?.en;

              return (
                <article
                  key={item.id}
                  id={`entry-${item.id}`}
                  className={`grid grid-cols-1 lg:grid-cols-[1fr_230px_1fr] gap-3 lg:gap-4 items-stretch rounded-2xl transition-all duration-500 ${
                    isHighlighted
                      ? 'ring-4 ring-[#FACC15] ring-offset-4 ring-offset-[#F3F0FA] dark:ring-offset-[#190F33] scale-[1.005]'
                      : ''
                  }`}
                >
                  {/* ZONE 1: LEFT - CHINA (COLOURFUL CLICKABLE CARD) */}
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => handleCardWikiClick(item.china)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleCardWikiClick(item.china);
                      }
                    }}
                    className={`rounded-2xl ${chinaTheme.card} border-2 border-b-4 p-4 shadow-sm hover:shadow-lg active:translate-y-0.5 transition-all flex flex-col justify-between cursor-pointer text-left`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-black shadow-2xs ${chinaTheme.badge}`}
                        >
                          {lang === 'zh' ? '中國' : 'CHINA'}
                        </span>
                        {item.rulerWiki && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenWiki(item.rulerWiki);
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-xs font-bold bg-[#D89E00] hover:bg-[#EAB308] text-[#1E1400] border-b-2 border-[#946B00] cursor-pointer"
                          >
                            <Crown className="w-3.5 h-3.5" />
                            <span>
                              {lang === 'zh' ? item.rulerWiki.label.zh : item.rulerWiki.label.en}
                            </span>
                          </button>
                        )}
                      </div>

                      <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white leading-snug">
                        {lang === 'zh' ? item.china?.title?.zh : item.china?.title?.en}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 mt-1.5 leading-relaxed">
                        {lang === 'zh' ? item.china?.detail?.zh : item.china?.detail?.en}
                      </p>

                      {impactText && (
                        <div className="mt-3 rounded-xl bg-amber-100/80 dark:bg-amber-950/45 border border-amber-400/70 dark:border-amber-600/50 px-3 py-2 flex items-start gap-2">
                          <Zap className="w-4 h-4 text-[#B45309] dark:text-amber-400 shrink-0 mt-0.5" />
                          <div className="text-xs leading-relaxed text-amber-950 dark:text-amber-100">
                            <span className="font-black mr-1.5 text-[#B45309] dark:text-amber-300">
                              {lang === 'zh' ? '歷史影響：' : 'Impact:'}
                            </span>
                            {impactText}
                          </div>
                        </div>
                      )}
                    </div>

                    {((Array.isArray(item.china?.keywords) && item.china.keywords.length > 0) ||
                      (Array.isArray(item.locations) && item.locations.length > 0)) && (
                      <div className={`mt-3 pt-2.5 border-t ${chinaTheme.divider} space-y-2`}>
                        {Array.isArray(item.china?.keywords) && item.china.keywords.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {item.china.keywords.map((kw, kIdx) => (
                              <button
                                key={kIdx}
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleOpenWiki(kw);
                                }}
                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${getChipStyle(kw, kIdx, 'cn')}`}
                              >
                                <BookOpen className="w-3 h-3 shrink-0" />
                                <span>{lang === 'zh' ? kw.label.zh : kw.label.en}</span>
                              </button>
                            ))}
                          </div>
                        )}

                        {Array.isArray(item.locations) && item.locations.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {item.locations.map((loc, lIdx) => (
                              <button
                                key={lIdx}
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleOpenWiki({ label: loc.name, wiki: loc.wiki });
                                }}
                                title={
                                  typeof loc.lat === 'number' && typeof loc.lng === 'number'
                                    ? `${loc.lat.toFixed(2)}°N, ${loc.lng.toFixed(2)}°E`
                                    : undefined
                                }
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${getChipStyle({ label: loc.name, wiki: loc.wiki }, lIdx + 2, 'loc')}`}
                              >
                                <MapPin className="w-3 h-3 shrink-0" />
                                <span>{lang === 'zh' ? loc.name?.zh : loc.name?.en}</span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* ZONE 2: CENTER SPINE */}
                  <div
                    className={`rounded-2xl ${spineStyle.bg} border-b-4 ${spineStyle.border} text-white p-3.5 flex flex-col items-center justify-center text-center shadow-md relative`}
                  >
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-black ${spineStyle.badge}`}
                    >
                      {lang === 'zh' ? item.year?.zh : item.year?.en}
                    </span>

                    <div className="text-base sm:text-lg font-black mt-2 leading-tight">
                      {lang === 'zh' ? item.dynasty?.zh : item.dynasty?.en}
                    </div>

                    {Array.isArray(item.categories) && item.categories.length > 0 && (
                      <div className="mt-1.5 flex flex-wrap justify-center gap-1">
                        {item.categories.map((cat) => {
                          const meta = CATEGORY_META[cat];
                          if (!meta) return null;
                          const pillColor =
                            SPINE_CAT_STYLES[cat] ||
                            'bg-purple-200 text-purple-950 border border-purple-400';
                          return (
                            <button
                              key={cat}
                              type="button"
                              onClick={() =>
                                setSelectedCategory((prev) => (prev === cat ? 'all' : cat))
                              }
                              className={`px-2 py-0.5 rounded text-[10px] font-extrabold shadow-2xs transition-all cursor-pointer ${pillColor}`}
                            >
                              {lang === 'zh' ? meta.zh : meta.en}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {Array.isArray(item.figures) && item.figures.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap justify-center gap-1">
                        {item.figures.map((fig, fIdx) => {
                          const figStyle =
                            SPINE_FIGURE_STYLES[fIdx % SPINE_FIGURE_STYLES.length];
                          return (
                            <button
                              key={fIdx}
                              type="button"
                              onClick={() => handleOpenWiki(fig)}
                              className={`px-2 py-0.5 rounded-md text-[11px] font-extrabold shadow-2xs transition-all cursor-pointer ${figStyle}`}
                            >
                              {lang === 'zh' ? fig.label.zh : fig.label.en}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {!activeDeepDiveId && item.deepDiveId && deepDiveMap[item.deepDiveId] && (
                      <button
                        type="button"
                        onClick={() => setActiveDeepDiveId(item.deepDiveId)}
                        className="mt-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FACC15] hover:bg-[#FDE047] text-[#1E1400] font-black text-[11px] border-b-2 border-[#A16207] cursor-pointer"
                      >
                        <Crown className="w-3 h-3" />
                        <span>
                          {MODERN_DEEP_DIVE_IDS.has(item.deepDiveId)
                            ? lang === 'zh'
                              ? '專題深潛'
                              : 'Deep-Dive'
                            : lang === 'zh'
                              ? '歷代帝王表'
                              : 'Emperors'}
                        </span>
                        <ChevronRight className="w-3 h-3" />
                      </button>
                    )}

                    {Array.isArray(item.relatedIds) && item.relatedIds.length > 0 && (() => {
                      const validRelated = item.relatedIds
                        .slice(0, 3)
                        .map((relId) => {
                          const relItem = searchIndexMap[relId];
                          const label = getRelatedLabel(relId, relItem, lang);
                          const isMeaningful = Boolean(relItem?.title || RELATED_FALLBACK_TITLES[relId]);
                          return { relId, relItem, label, isMeaningful };
                        })
                        .filter((r) => r.isMeaningful);

                      if (validRelated.length === 0) return null;

                      const relPillColors = [
                        'bg-amber-100/95 hover:bg-amber-200 text-amber-950 border border-amber-400',
                        'bg-teal-100/95 hover:bg-teal-200 text-teal-950 border border-teal-400',
                        'bg-rose-100/95 hover:bg-rose-200 text-rose-950 border border-rose-400',
                      ];

                      return (
                        <div className="mt-3 pt-2 border-t border-white/20 w-full space-y-1">
                          <div className="text-[10px] font-black uppercase tracking-wider text-amber-200 flex items-center justify-center gap-1">
                            <Link2 className="w-3 h-3" />
                            <span>{lang === 'zh' ? '關聯條目' : 'Related'}</span>
                          </div>
                          <div className="flex flex-col gap-1">
                            {validRelated.map(({ relId, relItem, label }, rIdx) => (
                              <button
                                key={relId}
                                type="button"
                                onClick={() => jumpToEntry(relItem || { id: relId })}
                                className={`w-full px-2 py-1 rounded-md text-[10px] font-extrabold truncate text-left shadow-2xs transition-all cursor-pointer ${relPillColors[rIdx % relPillColors.length]}`}
                                title={label}
                              >
                                ↗ {label}
                              </button>
                            ))}
                          </div>
                        </div>
                      );
                    })()}
                  </div>

                  {/* ZONE 3: RIGHT - GLOBAL (COLOURFUL CLICKABLE CARD) */}
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => handleCardWikiClick(item.global)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleCardWikiClick(item.global);
                      }
                    }}
                    className={`rounded-2xl ${globalTheme.card} border-2 border-b-4 p-4 shadow-sm hover:shadow-lg active:translate-y-0.5 transition-all flex flex-col justify-between cursor-pointer text-left`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-black shadow-2xs ${globalTheme.badge}`}
                        >
                          {lang === 'zh'
                            ? item.global?.region?.zh || '世界'
                            : item.global?.region?.en || 'WORLD'}
                        </span>
                      </div>

                      <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white leading-snug">
                        {lang === 'zh' ? item.global?.title?.zh : item.global?.title?.en}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 mt-1.5 leading-relaxed">
                        {lang === 'zh' ? item.global?.detail?.zh : item.global?.detail?.en}
                      </p>
                    </div>

                    <div className={`mt-3 pt-2.5 border-t ${globalTheme.divider} space-y-2`}>
                      {Array.isArray(item.global?.keywords) && item.global.keywords.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
{item.global.keywords.map((kw, kIdx) => (
                              <button
                                key={kIdx}
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleOpenWiki(kw);
                                }}
                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${getChipStyle(kw, kIdx, 'gl')}`}
                              >
                                <Globe className="w-3 h-3 shrink-0" />
                                <span>{lang === 'zh' ? kw.label.zh : kw.label.en}</span>
                              </button>
                            ))}
                          </div>
                      )}

                      {item.evidence && (
                        <div className="text-[11px] sm:text-xs text-slate-700 dark:text-slate-200 bg-white/75 dark:bg-[#1E1B4B]/80 border border-indigo-200/80 dark:border-indigo-700/60 rounded-lg px-2.5 py-1.5 flex items-start gap-1.5">
                          <ScrollText className="w-3.5 h-3.5 text-[#46178F] dark:text-amber-300 shrink-0 mt-0.5" />
                          <span>{lang === 'zh' ? item.evidence.zh : item.evidence.en}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      {/* MODAL 1: Global Search Overlay */}
      {searchOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Global History Search"
          className="fixed inset-0 z-50 flex items-start justify-center pt-10 sm:pt-16 px-3 bg-black/60 backdrop-blur-xs"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="w-full max-w-3xl max-h-[82vh] bg-[#FAF8FF] dark:bg-[#1E123B] text-slate-900 dark:text-slate-100 rounded-2xl shadow-2xl border-4 border-[#46178F] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#46178F] text-white p-4 border-b-4 border-[#2D0E5E] space-y-3">
              <div className="flex items-center gap-2">
                <Search className="w-5 h-5 text-[#FACC15] shrink-0" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={
                    lang === 'zh'
                      ? '搜尋朝代、事件、人物、地點或歷史影響（全庫 965 條）…'
                      : 'Search dynasties, events, figures, locations, or impact (965 entries)…'
                  }
                  className="flex-1 bg-white/15 focus:bg-white/25 text-white placeholder-purple-200 rounded-xl px-3.5 py-2 text-sm font-bold outline-none ring-1 ring-white/25 focus:ring-[#FACC15]"
                />
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  className="p-2 rounded-xl bg-[#E21B3C] hover:bg-[#F43F5E] text-white cursor-pointer"
                  aria-label="Close Search"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                {[
                  { id: 'all', zh: '全部範圍', en: 'All' },
                  { id: 'era', zh: '11大時代', en: 'Main Eras' },
                  { id: 'deepDive', zh: '22專題年表', en: 'Deep-Dives' },
                ].map((sc) => (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => setSearchScope(sc.id)}
                    className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer ${
                      searchScope === sc.id
                        ? 'bg-[#FACC15] text-[#1E1400]'
                        : 'bg-white/15 text-purple-100 hover:bg-white/25'
                    }`}
                  >
                    {lang === 'zh' ? sc.zh : sc.en}
                  </button>
                ))}

                <span className="opacity-40 mx-0.5">|</span>

                {Object.entries(CATEGORY_META).map(([key, meta]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSearchCategory(key)}
                    className={`px-2 py-1 rounded-lg font-bold cursor-pointer ${
                      searchCategory === key
                        ? 'bg-[#1368CE] text-white ring-1 ring-white'
                        : 'bg-white/10 text-purple-100 hover:bg-white/20'
                    }`}
                  >
                    {lang === 'zh' ? meta.zh : meta.en}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
              {searchLoading && (
                <div className="flex items-center justify-center py-12 gap-2 text-purple-700 dark:text-purple-300 font-bold">
                  <Loader2 className="w-6 h-6 animate-spin" />
                  <span>{lang === 'zh' ? '正在載入全庫檢索索引…' : 'Loading search index…'}</span>
                </div>
              )}

              {!searchLoading && searchError && (
                <div className="rounded-xl bg-rose-100 dark:bg-rose-950/60 p-4 text-rose-900 dark:text-rose-200 text-sm font-bold">
                  {searchError}
                </div>
              )}

              {!searchLoading && !searchError && searchResults.length === 0 && (
                <p className="text-center py-10 text-sm font-bold text-slate-500 dark:text-slate-400">
                  {lang === 'zh' ? '找不到符合的歷史條目。' : 'No matching history entries found.'}
                </p>
              )}

              {!searchLoading &&
                !searchError &&
                searchResults.map((item) => {
                  const itemScope = item.sliceType || item.scope;
                  const itemDdId = item.deepDiveId || (itemScope === 'deepDive' ? item.sliceId : null);
                  const scopeLabel =
                    itemScope === 'deepDive'
                      ? deepDiveMap[itemDdId]?.title?.[lang] || itemDdId
                      : eraMap[item.eraId]?.[lang] || item.eraId;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => jumpToEntry(item)}
                      className="w-full text-left rounded-xl bg-white dark:bg-[#2A1B4E] hover:bg-purple-50 dark:hover:bg-[#352361] border border-purple-200 dark:border-purple-800 p-3.5 transition-all cursor-pointer group"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="px-2 py-0.5 rounded-md text-[11px] font-black bg-[#46178F] text-white">
                            {lang === 'zh' ? item.year?.zh : item.year?.en}
                          </span>
                          <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-purple-100 dark:bg-purple-900/60 text-purple-900 dark:text-purple-200">
                            {scopeLabel}
                          </span>
                        </div>
                        <span className="text-xs font-bold text-purple-600 dark:text-purple-300 group-hover:translate-x-0.5 transition-transform">
                          {lang === 'zh' ? '前往條目 →' : 'Jump →'}
                        </span>
                      </div>

                      <div className="font-black text-sm sm:text-base text-slate-900 dark:text-white">
                        {lang === 'zh' ? item.title?.zh : item.title?.en}
                      </div>

                      {item.snippet?.[lang] && (
                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 line-clamp-2">
                          {item.snippet[lang]}
                        </p>
                      )}

                      {Array.isArray(item.locations?.[lang]) && item.locations[lang].length > 0 && (
                        <div className="mt-1.5 flex flex-wrap gap-1">
                          {item.locations[lang].slice(0, 3).map((locName, idx) => (
                            <span
                              key={idx}
                              className="inline-flex items-center gap-0.5 text-[10px] font-bold text-teal-800 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/50 px-1.5 py-0.5 rounded"
                            >
                              <MapPin className="w-2.5 h-2.5" />
                              {locName}
                            </span>
                          ))}
                        </div>
                      )}
                    </button>
                  );
                })}
            </div>
          </div>
        </div>
      )}

      {/* DRAWER 2: Figures Index Drawer */}
      {figuresOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Historical Figures Index"
          className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs"
          onClick={() => setFiguresOpen(false)}
        >
          <div
            className="w-full max-w-xl bg-[#FAF8FF] dark:bg-[#1E123B] text-slate-900 dark:text-slate-100 h-full shadow-2xl border-l-4 border-[#0AA3A3] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#0AA3A3] dark:bg-[#086E6E] text-white px-5 py-4 border-b-4 border-[#066B6B] space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-[#FACC15]" />
                  <div>
                    <h3 className="text-base sm:text-lg font-black">
                      {lang === 'zh' ? '歷史人物跨時代索引' : 'Historical Figures Index'}
                    </h3>
                    <p className="text-[11px] text-teal-100 font-bold">
                      {figuresIndex
                        ? lang === 'zh'
                          ? `共收錄 ${figuresIndex.totalFigures.toLocaleString()} 位中外歷史人物`
                          : `${figuresIndex.totalFigures.toLocaleString()} cross-referenced figures`
                        : lang === 'zh'
                          ? '載入人物索引中…'
                          : 'Loading figures directory…'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setFiguresOpen(false)}
                  className="p-1.5 rounded-lg bg-[#E21B3C] hover:bg-[#F43F5E] text-white cursor-pointer"
                  aria-label="Close Figures Index"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                <input
                  type="text"
                  value={figuresQuery}
                  onChange={(e) => {
                    setFiguresQuery(e.target.value);
                    setFiguresLimit(60);
                  }}
                  placeholder={lang === 'zh' ? '輸入人物中英文姓名…' : 'Filter by name (ZH / EN)…'}
                  className="flex-1 min-w-[160px] bg-white/15 focus:bg-white/25 text-white placeholder-teal-100 rounded-xl px-3 py-1.5 text-xs font-bold outline-none ring-1 ring-white/25"
                />

                <select
                  value={figuresEraFilter}
                  onChange={(e) => {
                    setFiguresEraFilter(e.target.value);
                    setFiguresLimit(60);
                  }}
                  className="bg-[#066B6B] text-white rounded-xl px-2.5 py-1.5 text-xs font-bold outline-none cursor-pointer"
                >
                  <option value="all">{lang === 'zh' ? '全部時代' : 'All Eras'}</option>
                  {eras.map((era) => (
                    <option key={era.id} value={era.id}>
                      {era.num}. {lang === 'zh' ? era.zh : era.en}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={() => setFiguresSortBy((p) => (p === 'count' ? 'year' : 'count'))}
                  className="px-2.5 py-1.5 rounded-xl bg-[#FACC15] text-[#1E1400] text-xs font-black cursor-pointer"
                >
                  {figuresSortBy === 'count'
                    ? lang === 'zh'
                      ? '按出現次數'
                      : 'By Frequency'
                    : lang === 'zh'
                      ? '按年代先後'
                      : 'Chronological'}
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
              {figuresLoading && (
                <div className="flex items-center justify-center py-16 gap-2 text-teal-700 dark:text-teal-300 font-bold">
                  <Loader2 className="w-6 h-6 animate-spin" />
                  <span>{lang === 'zh' ? '正在載入人物索引…' : 'Loading figures index…'}</span>
                </div>
              )}

              {!figuresLoading && figuresError && (
                <div className="rounded-xl bg-rose-100 dark:bg-rose-950/60 p-4 text-rose-900 dark:text-rose-200 text-sm font-bold">
                  {figuresError}
                </div>
              )}

              {!figuresLoading &&
                !figuresError &&
                filteredFigures.slice(0, figuresLimit).map((fig) => {
                  const isExpanded = expandedFigureId === fig.id;
                  return (
                    <div
                      key={fig.id}
                      className="rounded-xl bg-white dark:bg-[#2A1B4E] border border-teal-200/80 dark:border-teal-900/70 overflow-hidden"
                    >
                      <div
                        role="button"
                        tabIndex={0}
                        onClick={() => setExpandedFigureId(isExpanded ? null : fig.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setExpandedFigureId(isExpanded ? null : fig.id);
                          }
                        }}
                        className="p-3 flex items-center justify-between gap-2 hover:bg-teal-50/70 dark:hover:bg-[#33225E] cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="font-black text-sm text-slate-900 dark:text-white flex items-center gap-2 flex-wrap">
                            <span>{lang === 'zh' ? fig.label?.zh : fig.label?.en}</span>
                            <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                              {lang === 'zh' ? fig.label?.en : fig.label?.zh}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                            {formatYearSpan(fig.firstYear, fig.lastYear, lang)}
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenWiki({ label: fig.label, wiki: fig.wiki });
                            }}
                            className="px-2 py-1 rounded-lg bg-[#1368CE] hover:bg-[#1976E8] text-white text-[11px] font-bold cursor-pointer"
                          >
                            Wiki
                          </button>
                          <span className="px-2 py-1 rounded-lg bg-teal-100 dark:bg-teal-900/60 text-teal-900 dark:text-teal-200 text-xs font-black">
                            {fig.count} {lang === 'zh' ? '條' : '×'}
                          </span>
                        </div>
                      </div>

                      {isExpanded && Array.isArray(fig.appearances) && (
                        <div className="px-3 pb-3 pt-1 border-t border-teal-100 dark:border-teal-900/50 space-y-1.5 bg-teal-50/40 dark:bg-[#221540]">
                          {fig.appearances.map((app, aIdx) => (
                            <button
                              key={`${app.entryId}-${aIdx}`}
                              type="button"
                              onClick={() => jumpToEntry(app)}
                              className="w-full text-left px-2.5 py-2 rounded-lg bg-white dark:bg-[#2E1E56] hover:bg-purple-50 dark:hover:bg-[#3A276B] border border-purple-200/70 dark:border-purple-800 text-xs transition-all cursor-pointer flex items-center justify-between gap-2"
                            >
                              <div className="min-w-0">
                                <span className="font-black text-[#46178F] dark:text-purple-300 mr-1.5">
                                  {lang === 'zh' ? app.year?.zh : app.year?.en}
                                </span>
                                <span className="font-bold text-slate-800 dark:text-slate-100">
                                  {(lang === 'zh' ? app.title?.zh : app.title?.en) ||
                                    (lang === 'zh'
                                      ? searchIndexMap[app.entryId]?.title?.zh
                                      : searchIndexMap[app.entryId]?.title?.en) ||
                                    (app.sliceType === 'deepDive'
                                      ? deepDiveMap[app.sliceId]?.title?.[lang]
                                      : eraMap[app.sliceId]?.[lang]) ||
                                    app.entryId}
                                </span>
                              </div>
                              <ChevronRight className="w-3.5 h-3.5 text-purple-500 shrink-0" />
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}

              {!figuresLoading && filteredFigures.length > figuresLimit && (
                <button
                  type="button"
                  onClick={() => setFiguresLimit((prev) => prev + 80)}
                  className="w-full py-2.5 rounded-xl bg-[#0AA3A3] hover:bg-[#0DB8B8] text-white font-black text-xs cursor-pointer"
                >
                  {lang === 'zh'
                    ? `顯示更多人物（已顯示 ${figuresLimit} / ${filteredFigures.length}）`
                    : `Load More (${figuresLimit} / ${filteredFigures.length})`}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* DRAWER 3: Right-Hand Live Wikipedia Drawer */}
      {drawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Wikipedia Summary Drawer"
          className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            className="w-full max-w-lg bg-[#FAF8FF] dark:bg-[#1E123B] text-slate-900 dark:text-slate-100 h-full shadow-2xl border-l-4 border-[#46178F] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#46178F] text-white px-5 py-4 flex items-center justify-between gap-3 border-b-4 border-[#2D0E5E]">
              <div className="flex items-center gap-2 min-w-0">
                <Sparkles className="w-5 h-5 text-[#FACC15] shrink-0" />
                <div className="truncate">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-purple-200">
                    {lang === 'zh' ? '維基百科即時資料 (zh-hk)' : 'Live Wikipedia API Summary'}
                  </div>
                  <h3 className="text-base sm:text-lg font-black truncate">
                    {wikiData?.title ||
                      (lang === 'zh' ? activeWikiTarget?.label?.zh : activeWikiTarget?.label?.en)}
                  </h3>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setLang((prev) => (prev === 'zh' ? 'en' : 'zh'))}
                  className="px-2.5 py-1 rounded-lg bg-[#1368CE] text-white text-xs font-bold border-b-2 border-[#0B4285] cursor-pointer"
                >
                  {lang === 'zh' ? 'EN' : '繁中'}
                </button>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="p-1.5 rounded-lg bg-[#E21B3C] hover:bg-[#F43F5E] text-white border-b-2 border-[#9E1028] cursor-pointer"
                  aria-label="Close Wikipedia Panel"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {wikiLoading && (
                <div className="flex flex-col items-center justify-center py-16 text-purple-700 dark:text-purple-300 gap-3">
                  <Loader2 className="w-8 h-8 animate-spin" />
                  <p className="text-sm font-bold">
                    {lang === 'zh' ? '正在從維基百科載入條目摘要…' : 'Fetching live Wikipedia summary…'}
                  </p>
                </div>
              )}

              {!wikiLoading && wikiError && (
                <div className="rounded-xl bg-rose-100 dark:bg-rose-950/60 border border-rose-400 p-4 text-rose-900 dark:text-rose-200 flex items-start gap-2.5">
                  <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                  <div className="text-sm">
                    <p className="font-bold">
                      {lang === 'zh' ? '無法讀取此維基百科條目' : 'Unable to load Wikipedia article'}
                    </p>
                    <p className="text-xs mt-1 opacity-80">{wikiError}</p>
                  </div>
                </div>
              )}

              {!wikiLoading && !wikiError && wikiData && (
                <>
                  {wikiData.thumbnail && (
                    <div className="rounded-xl overflow-hidden border-2 border-purple-300/60 dark:border-purple-700 bg-purple-100/50 dark:bg-purple-950/40">
                      <img
                        src={wikiData.thumbnail}
                        alt={wikiData.title}
                        className="w-full max-h-64 object-contain mx-auto"
                      />
                    </div>
                  )}

                  {wikiData.subtitle && (
                    <p className="text-xs font-bold uppercase tracking-wide text-purple-700 dark:text-purple-300">
                      {wikiData.subtitle}
                    </p>
                  )}

                  <div className="space-y-3.5 text-sm sm:text-base leading-relaxed text-slate-800 dark:text-slate-200">
                    {wikiData.paragraphs.map((para, pIdx) => (
                      <p key={pIdx}>{para}</p>
                    ))}
                  </div>
                </>
              )}
            </div>

            {wikiData?.url && (
              <div className="p-4 border-t border-purple-200 dark:border-purple-800 bg-[#EFEAFA] dark:bg-[#170D2E]">
                <a
                  href={wikiData.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#26890C] hover:bg-[#2EA40F] text-white font-black text-sm border-b-[3px] border-[#185C06] transition-all"
                >
                  <span>
                    {lang === 'zh' ? '前往維基百科閱讀完整條目' : 'Read Full Article on Wikipedia'}
                  </span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
