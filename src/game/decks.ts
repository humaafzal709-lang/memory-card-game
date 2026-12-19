export type DeckId = 'animals' | 'treats' | 'nature' | 'fun';

export type GameStatus = 'IDLE' | 'PLAYING' | 'WON';

export interface EmojiEntry {
  emoji: string;
  label: string;
  tint: string;
}

export interface DeckTheme {
  id: DeckId;
  name: string;
  preview: string;
  backFrom: string;
  backTo: string;
  accentHex: string;
  accentClass: string;
  progressBarClass: string;
  items: EmojiEntry[];
}

export interface CardItem {
  id: string;
  pairId: number;
  emoji: string;
  label: string;
  tint: string;
  isFlipped: boolean;
  isMatched: boolean;
  isMismatched: boolean;
}

export interface BestRecord {
  score: number;
  moves: number;
  seconds: number;
}

export const TOTAL_PAIRS = 8;

export const DECK_THEMES: DeckTheme[] = [
  {
    id: 'animals',
    name: 'Animals',
    preview: '🦊',
    backFrom: '#2563eb',
    backTo: '#0284c7',
    accentHex: '#0284c7',
    accentClass: 'text-sky-700',
    progressBarClass: 'bg-sky-500',
    items: [
      { emoji: '🦊', label: 'Fox', tint: '#fff1e6' },
      { emoji: '🐼', label: 'Panda', tint: '#f1f5f9' },
      { emoji: '🦁', label: 'Lion', tint: '#fef3c7' },
      { emoji: '🐸', label: 'Frog', tint: '#dcfce7' },
      { emoji: '🦋', label: 'Butterfly', tint: '#e0f2fe' },
      { emoji: '🐙', label: 'Octopus', tint: '#ffe4e6' },
      { emoji: '🐬', label: 'Dolphin', tint: '#cffafe' },
      { emoji: '🦉', label: 'Owl', tint: '#ede9fe' },
    ],
  },
  {
    id: 'treats',
    name: 'Treats',
    preview: '🍓',
    backFrom: '#e11d48',
    backTo: '#f97316',
    accentHex: '#e11d48',
    accentClass: 'text-rose-700',
    progressBarClass: 'bg-rose-500',
    items: [
      { emoji: '🍓', label: 'Strawberry', tint: '#ffe4e6' },
      { emoji: '🍉', label: 'Watermelon', tint: '#dcfce7' },
      { emoji: '🍩', label: 'Donut', tint: '#fce7f3' },
      { emoji: '🍕', label: 'Pizza', tint: '#fef3c7' },
      { emoji: '🥑', label: 'Avocado', tint: '#ecfccb' },
      { emoji: '🍦', label: 'Ice Cream', tint: '#ffedd5' },
      { emoji: '🍋', label: 'Lemon', tint: '#fef9c3' },
      { emoji: '🧁', label: 'Cupcake', tint: '#e0f2fe' },
    ],
  },
  {
    id: 'nature',
    name: 'Nature',
    preview: '🌈',
    backFrom: '#059669',
    backTo: '#0d9488',
    accentHex: '#059669',
    accentClass: 'text-emerald-700',
    progressBarClass: 'bg-emerald-500',
    items: [
      { emoji: '🌈', label: 'Rainbow', tint: '#e0f2fe' },
      { emoji: '🌻', label: 'Sunflower', tint: '#fef9c3' },
      { emoji: '🌙', label: 'Crescent Moon', tint: '#e0e7ff' },
      { emoji: '🔥', label: 'Flame', tint: '#ffedd5' },
      { emoji: '❄️', label: 'Snowflake', tint: '#cffafe' },
      { emoji: '🍀', label: 'Clover', tint: '#dcfce7' },
      { emoji: '🌺', label: 'Hibiscus', tint: '#ffe4e6' },
      { emoji: '⚡', label: 'Lightning', tint: '#fef3c7' },
    ],
  },
  {
    id: 'fun',
    name: 'Travel',
    preview: '🚀',
    backFrom: '#4f46e5',
    backTo: '#2563eb',
    accentHex: '#4f46e5',
    accentClass: 'text-indigo-700',
    progressBarClass: 'bg-indigo-500',
    items: [
      { emoji: '🚀', label: 'Rocket', tint: '#e0e7ff' },
      { emoji: '🎈', label: 'Balloon', tint: '#ffe4e6' },
      { emoji: '🎸', label: 'Guitar', tint: '#ffedd5' },
      { emoji: '🎨', label: 'Paint Palette', tint: '#fef3c7' },
      { emoji: '⚽', label: 'Soccer Ball', tint: '#f1f5f9' },
      { emoji: '🚲', label: 'Bicycle', tint: '#dcfce7' },
      { emoji: '🎧', label: 'Headphones', tint: '#cffafe' },
      { emoji: '🧭', label: 'Compass', tint: '#fef9c3' },
    ],
  },
];

export function getDeckTheme(deckId: DeckId): DeckTheme {
  return DECK_THEMES.find((deck) => deck.id === deckId) ?? DECK_THEMES[0];
}

function shuffle<T>(list: T[]): T[] {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function createShuffledDeck(deckId: DeckId, seed: number): CardItem[] {
  const theme = getDeckTheme(deckId);
  const pairs: CardItem[] = theme.items.flatMap((item, pairId) => [
    {
      id: `${deckId}-${seed}-${pairId}-a`,
      pairId,
      emoji: item.emoji,
      label: item.label,
      tint: item.tint,
      isFlipped: false,
      isMatched: false,
      isMismatched: false,
    },
    {
      id: `${deckId}-${seed}-${pairId}-b`,
      pairId,
      emoji: item.emoji,
      label: item.label,
      tint: item.tint,
      isFlipped: false,
      isMatched: false,
      isMismatched: false,
    },
  ]);
  return shuffle(pairs);
}

export function formatTime(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function calculateStarRating(moves: number): 1 | 2 | 3 {
  if (moves <= 13) return 3;
  if (moves <= 19) return 2;
  return 1;
}
