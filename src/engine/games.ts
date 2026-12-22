export type GameId =
  | 'memory'
  | 'attention'
  | 'speed'
  | 'flexibility'
  | 'logic'
  | 'spatial';

export interface GameMeta {
  id: GameId;
  title: string;
  domain: string;
  color: string;
  shortDesc: string;
  howToPlay: string;
}

export const GAMES_CATALOG: GameMeta[] = [
  {
    id: 'memory',
    title: 'Matris İz',
    domain: 'Hafıza',
    color: '#8b5cf6',
    shortDesc: 'Yanan kareleri aklında tut ve sırası kaybolmadan işaretle.',
    howToPlay: 'Kısa süre parlayan mavi kareleri hatırla ve dokunarak seç.',
  },
  {
    id: 'attention',
    title: 'Renk Çelişkisi',
    domain: 'Dikkat',
    color: '#f43f5e',
    shortDesc: 'Stroop etkisi: kelimenin anlamını değil, YAZI RENGİNİ seç.',
    howToPlay: 'Ekrandaki kelimenin yazıldığı mürekkep rengini en hızlı şekilde seç.',
  },
  {
    id: 'speed',
    title: 'İşlem Akışı',
    domain: 'Hız & Sayılar',
    color: '#06b6d4',
    shortDesc: 'Zihinden hızlı toplama, çıkarma ve çarpma serileri.',
    howToPlay: 'Süre dolmadan doğru işlem sonucuna tıkla; seri arttıkça çarpan yükselir.',
  },
  {
    id: 'flexibility',
    title: 'Esnek Zihin',
    domain: 'Esneklik',
    color: '#f59e0b',
    shortDesc: 'Değişen kurala (Çift mi? / Sıcak renk mi?) anında uyum sağla.',
    howToPlay: 'Üstteki aktif kurala bakarak kart için Evet veya Hayır de.',
  },
  {
    id: 'logic',
    title: 'Mantık Zinciri',
    domain: 'Mantık',
    color: '#10b981',
    shortDesc: 'Sayı dizisindeki kuralı yakala ve sonraki halkayı tamamla.',
    howToPlay: 'Verilen sayı dizisini incele, soru işaretinin yerine gelecek değeri seç.',
  },
  {
    id: 'spatial',
    title: 'Yön Pusulası',
    domain: 'Uzamsal Odak',
    color: '#3b82f6',
    shortDesc: 'Flanker testi: çeldiricileri yoksay, yalnızca ORTADAKİ oku takip et.',
    howToPlay: '5 oktan sadece ortadakinin yönüne (Sol/Sağ) en hızlı şekilde bas.',
  },
];

export interface SpeedRound {
  expression: string;
  answer: number;
  options: number[];
}

export interface AttentionRound {
  wordLabel: string;
  inkColorName: string;
  inkHex: string;
  options: Array<{ name: string; hex: string }>;
}

export interface FlexibilityRound {
  number: number;
  colorName: 'Turuncu' | 'Kırmızı' | 'Mavi' | 'Yeşil';
  colorHex: string;
  rule: 'even' | 'warm';
  ruleLabel: string;
  expected: boolean;
}

export interface LogicRound {
  sequence: number[];
  answer: number;
  options: number[];
}

export interface SpatialRound {
  arrows: Array<'L' | 'R'>;
  center: 'L' | 'R';
}

export interface MemoryRound {
  gridSize: 3 | 4;
  targets: number[];
}

const COLORS = [
  { name: 'Kırmızı', hex: '#ef4444' },
  { name: 'Mavi', hex: '#3b82f6' },
  { name: 'Yeşil', hex: '#10b981' },
  { name: 'Sarı', hex: '#facc15' },
];

function randInt(min: number, max: number, rng = Math.random): number {
  return Math.floor(rng() * (max - min + 1)) + min;
}

function shuffle<T>(arr: T[], rng = Math.random): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function generateSpeedRound(level: number, rng = Math.random): SpeedRound {
  const maxN = 8 + level * 6;
  const opIdx = level >= 3 ? randInt(0, 2, rng) : randInt(0, 1, rng);
  let a = randInt(2, maxN, rng);
  let b = randInt(2, Math.max(5, Math.floor(maxN / 2)), rng);
  let answer = 0;
  let expression = '';

  if (opIdx === 0) {
    answer = a + b;
    expression = `${a} + ${b}`;
  } else if (opIdx === 1) {
    if (b > a) [a, b] = [b, a];
    answer = a - b;
    expression = `${a} − ${b}`;
  } else {
    a = randInt(2, 6 + level, rng);
    b = randInt(2, 9, rng);
    answer = a * b;
    expression = `${a} × ${b}`;
  }

  const distractors = new Set<number>([answer]);
  while (distractors.size < 4) {
    const delta = randInt(1, 5, rng) * (rng() > 0.5 ? 1 : -1);
    const val = Math.max(0, answer + delta);
    distractors.add(val);
  }
  return { expression, answer, options: shuffle([...distractors], rng) };
}

export function generateAttentionRound(_level: number, rng = Math.random): AttentionRound {
  const wordObj = COLORS[randInt(0, COLORS.length - 1, rng)];
  let inkObj = COLORS[randInt(0, COLORS.length - 1, rng)];
  while (inkObj.name === wordObj.name) {
    inkObj = COLORS[randInt(0, COLORS.length - 1, rng)];
  }
  return {
    wordLabel: wordObj.name.toLocaleUpperCase('tr-TR'),
    inkColorName: inkObj.name,
    inkHex: inkObj.hex,
    options: COLORS,
  };
}

export function generateFlexibilityRound(level: number, rng = Math.random): FlexibilityRound {
  const palette: Array<{ name: 'Turuncu' | 'Kırmızı' | 'Mavi' | 'Yeşil'; hex: string; warm: boolean }> = [
    { name: 'Turuncu', hex: '#f97316', warm: true },
    { name: 'Kırmızı', hex: '#ef4444', warm: true },
    { name: 'Mavi', hex: '#3b82f6', warm: false },
    { name: 'Yeşil', hex: '#10b981', warm: false },
  ];
  const number = randInt(1, 10 + level * 5, rng);
  const color = palette[randInt(0, palette.length - 1, rng)];
  const rule: 'even' | 'warm' = rng() > 0.5 ? 'even' : 'warm';
  return {
    number,
    colorName: color.name,
    colorHex: color.hex,
    rule,
    ruleLabel: rule === 'even' ? 'Sayı ÇİFT mi?' : 'Renk SICAK mı? (Turuncu/Kırmızı)',
    expected: rule === 'even' ? number % 2 === 0 : color.warm,
  };
}

export function generateLogicRound(level: number, rng = Math.random): LogicRound {
  const start = randInt(1, 10, rng);
  const step = randInt(2, 3 + level, rng);
  const isGeometric = level >= 4 && rng() > 0.5;
  const sequence: number[] = [];

  if (isGeometric) {
    const base = randInt(1, 3, rng);
    const mult = randInt(2, 3, rng);
    for (let i = 0; i < 4; i++) sequence.push(base * Math.pow(mult, i));
    const answer = base * Math.pow(mult, 4);
    const set = new Set<number>([answer]);
    while (set.size < 4) set.add(Math.max(1, answer + randInt(-6, 6, rng) * 2));
    return { sequence, answer, options: shuffle([...set], rng) };
  }

  for (let i = 0; i < 4; i++) sequence.push(start + step * i);
  const answer = start + step * 4;
  const set = new Set<number>([answer]);
  while (set.size < 4) set.add(Math.max(0, answer + randInt(-5, 5, rng)));
  return { sequence, answer, options: shuffle([...set], rng) };
}

export function generateSpatialRound(_level: number, rng = Math.random): SpatialRound {
  const center: 'L' | 'R' = rng() > 0.5 ? 'L' : 'R';
  const congruent = rng() > 0.6;
  const flank: 'L' | 'R' = congruent ? center : center === 'L' ? 'R' : 'L';
  return {
    arrows: [flank, flank, center, flank, flank],
    center,
  };
}

export function generateMemoryRound(level: number, rng = Math.random): MemoryRound {
  const gridSize: 3 | 4 = level >= 3 ? 4 : 3;
  const total = gridSize * gridSize;
  const targetCount = Math.min(total - 2, Math.max(3, 2 + level));
  const indices = shuffle(
    Array.from({ length: total }, (_, i) => i),
    rng
  );
  return {
    gridSize,
    targets: indices.slice(0, targetCount).sort((a, b) => a - b),
  };
}

export function nextAdaptiveLevel(currentLevel: number, accuracyPct: number): number {
  if (accuracyPct >= 80 && currentLevel < 5) return currentLevel + 1;
  if (accuracyPct < 45 && currentLevel > 1) return currentLevel - 1;
  return currentLevel;
}

export function scoreForCorrect(level: number, streak: number): number {
  return 100 + level * 20 + Math.min(streak, 5) * 15;
}
