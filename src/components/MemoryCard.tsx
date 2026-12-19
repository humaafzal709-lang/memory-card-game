import { Check } from 'lucide-react';
import type { CardItem, DeckTheme } from '../game/decks.ts';

interface MemoryCardProps {
  card: CardItem;
  index: number;
  theme: DeckTheme;
  disabled: boolean;
  onFlip: (cardId: string) => void;
}

const BACK_GRADIENT_BY_DECK: Record<DeckTheme['id'], string> = {
  animals: 'from-blue-600 via-sky-500 to-cyan-500 shadow-sky-900/20',
  treats: 'from-rose-500 via-pink-500 to-orange-400 shadow-rose-900/20',
  nature: 'from-emerald-600 via-teal-500 to-cyan-500 shadow-emerald-900/20',
  fun: 'from-indigo-600 via-blue-600 to-sky-500 shadow-indigo-900/20',
};

const HOVER_RING_BY_DECK: Record<DeckTheme['id'], string> = {
  animals: 'group-hover:shadow-sky-500/35 focus-visible:ring-sky-500',
  treats: 'group-hover:shadow-rose-500/35 focus-visible:ring-rose-500',
  nature: 'group-hover:shadow-emerald-500/35 focus-visible:ring-emerald-500',
  fun: 'group-hover:shadow-indigo-500/35 focus-visible:ring-indigo-500',
};

const DEAL_DELAY_CLASSES = [
  '[animation-delay:0ms]',
  '[animation-delay:20ms]',
  '[animation-delay:40ms]',
  '[animation-delay:60ms]',
  '[animation-delay:80ms]',
  '[animation-delay:100ms]',
  '[animation-delay:120ms]',
  '[animation-delay:140ms]',
  '[animation-delay:160ms]',
  '[animation-delay:180ms]',
  '[animation-delay:200ms]',
  '[animation-delay:220ms]',
  '[animation-delay:240ms]',
  '[animation-delay:260ms]',
  '[animation-delay:280ms]',
  '[animation-delay:300ms]',
];

export function MemoryCard({ card, index, theme, disabled, onFlip }: MemoryCardProps) {
  const isRevealed = card.isFlipped || card.isMatched;
  const backGradient = BACK_GRADIENT_BY_DECK[theme.id];
  const hoverRing = HOVER_RING_BY_DECK[theme.id];
  const delayClass = DEAL_DELAY_CLASSES[index] ?? '';

  const ariaLabel = card.isMatched
    ? `Card ${index + 1}, matched pair: ${card.label}`
    : isRevealed
      ? `Card ${index + 1}, revealed: ${card.label}`
      : `Card ${index + 1}, face down. Press to flip.`;

  const innerStateClass = [
    'card-inner',
    isRevealed ? 'is-flipped' : '',
    card.isMatched ? 'animate-match-pop' : '',
    card.isMismatched ? 'animate-mismatch-shake' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      type="button"
      onClick={() => onFlip(card.id)}
      disabled={disabled || card.isMatched}
      aria-label={ariaLabel}
      aria-pressed={isRevealed}
      className={[
        'group card-scene relative aspect-square w-full cursor-pointer select-none rounded-2xl bg-transparent p-0 outline-none animate-deal-in transition-transform duration-150 focus-visible:ring-4 focus-visible:ring-offset-2 focus-visible:ring-offset-white',
        delayClass,
        !isRevealed && !disabled
          ? 'hover:-translate-y-0.5 active:translate-y-0.5 active:scale-[0.97]'
          : '',
        card.isMatched ? 'cursor-default' : '',
        disabled && !isRevealed ? 'cursor-wait' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div className={innerStateClass}>
        {/* Back face */}
        <div
          className={`card-face card-back flex items-center justify-center bg-gradient-to-br shadow-[0_6px_0_rgba(15,23,42,0.12),0_10px_18px_-6px_rgba(15,23,42,0.22)] transition-shadow duration-200 ${backGradient} ${hoverRing}`}
        >
          <span
            aria-hidden="true"
            className="relative z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-[2px] transition-transform duration-200 group-hover:scale-110 sm:h-12 sm:w-12"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5 sm:h-6 sm:w-6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
          </span>
        </div>

        {/* Front face */}
        <div
          className={[
            'card-face card-front flex flex-col items-center justify-center border-2 transition-colors duration-200',
            card.isMatched
              ? 'border-emerald-400 bg-emerald-50 shadow-[0_4px_0_rgba(16,185,129,0.25),0_8px_18px_-8px_rgba(16,185,129,0.35)]'
              : card.isMismatched
                ? 'border-rose-400 bg-rose-50 shadow-[0_4px_0_rgba(244,63,94,0.24)]'
                : 'border-slate-200/90 bg-white shadow-[0_4px_0_rgba(15,23,42,0.08),0_10px_18px_-8px_rgba(15,23,42,0.16)]',
          ]
            .filter(Boolean)
            .join(' ')}
        >
          {card.isMatched && (
            <span
              aria-hidden="true"
              className="absolute top-1.5 right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-white shadow-sm sm:top-2 sm:right-2 sm:h-6 sm:w-6"
            >
              <Check className="h-3 w-3 sm:h-3.5 sm:w-3.5" strokeWidth={3} />
            </span>
          )}
          <span
            role="img"
            aria-label={card.label}
            className="text-4xl leading-none drop-shadow-[0_3px_4px_rgba(15,23,42,0.12)] sm:text-5xl md:text-[3.4rem]"
          >
            {card.emoji}
          </span>
        </div>
      </div>
    </button>
  );
}
