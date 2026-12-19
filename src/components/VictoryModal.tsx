import { useEffect, useRef } from 'react';
import { RotateCcw, Star, Trophy } from 'lucide-react';
import {
  calculateStarRating,
  DECK_THEMES,
  formatTime,
  type BestRecord,
  type DeckId,
} from '../game/decks.ts';

interface VictoryModalProps {
  open: boolean;
  score: number;
  moves: number;
  seconds: number;
  deckId: DeckId;
  bestRecord?: BestRecord;
  isNewBest: boolean;
  onPlayAgain: () => void;
  onSelectDeck: (deckId: DeckId) => void;
}

export function VictoryModal({
  open,
  score,
  moves,
  seconds,
  deckId,
  bestRecord,
  isNewBest,
  onPlayAgain,
  onSelectDeck,
}: VictoryModalProps) {
  const playAgainRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (open) {
      playAgainRef.current?.focus();
    }
  }, [open]);

  if (!open) return null;

  const stars = calculateStarRating(moves);
  const nextDeck = DECK_THEMES[(DECK_THEMES.findIndex((d) => d.id === deckId) + 1) % DECK_THEMES.length];

  const subtitle =
    stars === 3
      ? 'Incredible memory — you cleared the board like a pro.'
      : stars === 2
        ? 'Great focus! You found every matching pair cleanly.'
        : 'Every pair matched! Try again to beat your move count.';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="victory-heading"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[3px]"
    >
      <div className="animate-modal-enter relative w-full max-w-md rounded-3xl bg-white p-7 text-center shadow-[0_24px_60px_-16px_rgba(15,23,42,0.35)]">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 text-amber-500">
          <Trophy className="h-9 w-9" strokeWidth={2.2} />
        </div>

        <h2
          id="victory-heading"
          className="font-display text-3xl font-bold tracking-tight text-slate-900"
        >
          Congratulations!
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
          {subtitle}
        </p>

        {/* Star rating */}
        <div className="mt-5 flex items-center justify-center gap-2" aria-label={`Rating: ${stars} out of 3 stars`}>
          {[1, 2, 3].map((n) => (
            <Star
              key={n}
              className={`h-8 w-8 transition-transform duration-200 ${
                n <= stars
                  ? 'fill-amber-400 text-amber-400 drop-shadow-[0_2px_6px_rgba(245,158,11,0.4)]'
                  : 'fill-slate-100 text-slate-200'
              }`}
              strokeWidth={2}
            />
          ))}
        </div>

        {/* Summary stats row */}
        <div className="mt-6 grid grid-cols-3 divide-x divide-slate-200 border-y border-slate-100 py-4">
          <div className="px-2">
            <div className="text-xs font-medium text-slate-500">Score</div>
            <div className="font-display mt-0.5 text-2xl font-bold tabular-nums text-slate-900">
              {score}
            </div>
          </div>
          <div className="px-2">
            <div className="text-xs font-medium text-slate-500">Moves</div>
            <div className="font-display mt-0.5 text-2xl font-bold tabular-nums text-slate-900">
              {moves}
            </div>
          </div>
          <div className="px-2">
            <div className="text-xs font-medium text-slate-500">Time</div>
            <div className="font-display mt-0.5 text-2xl font-bold tabular-nums text-slate-900">
              {formatTime(seconds)}
            </div>
          </div>
        </div>

        {/* Best score quiet unboxed metadata */}
        {(isNewBest || bestRecord) && (
          <p className="mt-3 text-xs font-medium text-slate-500">
            {isNewBest ? (
              <span className="font-semibold text-emerald-600">New personal best for this deck</span>
            ) : bestRecord ? (
              <span>
                Best: <span className="tabular-nums text-slate-700">{bestRecord.score} pts</span>
                <span aria-hidden="true"> · </span>
                <span className="tabular-nums text-slate-700">{bestRecord.moves} moves</span>
                <span aria-hidden="true"> · </span>
                <span className="tabular-nums text-slate-700">{formatTime(bestRecord.seconds)}</span>
              </span>
            ) : null}
          </p>
        )}

        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
          <button
            ref={playAgainRef}
            type="button"
            onClick={onPlayAgain}
            className="inline-flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            Play Again
          </button>
          <button
            type="button"
            onClick={() => onSelectDeck(nextDeck.id)}
            className="inline-flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2 cursor-pointer"
          >
            <span aria-hidden="true">{nextDeck.preview}</span>
            Try {nextDeck.name}
          </button>
        </div>
      </div>
    </div>
  );
}
