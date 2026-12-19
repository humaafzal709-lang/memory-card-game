import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { ConfettiCanvas } from './components/ConfettiCanvas.tsx';
import { MemoryCard } from './components/MemoryCard.tsx';
import { VictoryModal } from './components/VictoryModal.tsx';
import {
  createShuffledDeck,
  DECK_THEMES,
  formatTime,
  getDeckTheme,
  TOTAL_PAIRS,
  type BestRecord,
  type CardItem,
  type DeckId,
  type GameStatus,
} from './game/decks.ts';
import {
  playFlipSound,
  playMatchSound,
  playMismatchSound,
  playRestartSound,
  playVictorySound,
} from './game/sound.ts';
import {
  loadBestRecords,
  loadSoundMuted,
  saveBestRecord,
  saveSoundMuted,
} from './game/storage.ts';

interface ScoreToast {
  id: number;
  text: string;
  tone: 'positive' | 'negative';
}

const MISMATCH_DELAY_MS = 780;
const VICTORY_MODAL_DELAY_MS = 460;

export default function App() {
  const [deckId, setDeckId] = useState<DeckId>('animals');
  const [roundSeed, setRoundSeed] = useState<number>(1);
  const [cards, setCards] = useState<CardItem[]>(() => createShuffledDeck('animals', 1));
  const [flippedIds, setFlippedIds] = useState<string[]>([]);
  const [status, setStatus] = useState<GameStatus>('IDLE');
  const [moves, setMoves] = useState<number>(0);
  const [seconds, setSeconds] = useState<number>(0);
  const [score, setScore] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [isLocked, setIsLocked] = useState<boolean>(false);
  const [showVictoryModal, setShowVictoryModal] = useState<boolean>(false);
  const [muted, setMuted] = useState<boolean>(() => loadSoundMuted());
  const [bestRecords, setBestRecords] = useState<Partial<Record<DeckId, BestRecord>>>(() =>
    loadBestRecords()
  );
  const [isNewBest, setIsNewBest] = useState<boolean>(false);
  const [scoreToast, setScoreToast] = useState<ScoreToast | null>(null);

  const mismatchTimerRef = useRef<number | null>(null);
  const victoryTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const toastIdRef = useRef<number>(0);

  const theme = useMemo(() => getDeckTheme(deckId), [deckId]);

  const matchedPairs = useMemo(
    () => cards.reduce((acc, card) => acc + (card.isMatched ? 1 : 0), 0) / 2,
    [cards]
  );

  const progressRatio = matchedPairs / TOTAL_PAIRS;
  const bestForDeck = bestRecords[deckId];

  const clearPendingTimers = useCallback(() => {
    if (mismatchTimerRef.current !== null) {
      window.clearTimeout(mismatchTimerRef.current);
      mismatchTimerRef.current = null;
    }
    if (victoryTimerRef.current !== null) {
      window.clearTimeout(victoryTimerRef.current);
      victoryTimerRef.current = null;
    }
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearPendingTimers();
    };
  }, [clearPendingTimers]);

  // Game timer starts on first card flip and stops immediately when won
  useEffect(() => {
    if (status !== 'PLAYING') return;
    const intervalId = window.setInterval(() => {
      setSeconds((prev) => prev + 1);
    }, 1000);
    return () => {
      window.clearInterval(intervalId);
    };
  }, [status]);

  const triggerToast = useCallback((text: string, tone: 'positive' | 'negative') => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastIdRef.current += 1;
    setScoreToast({ id: toastIdRef.current, text, tone });
    toastTimerRef.current = window.setTimeout(() => {
      setScoreToast(null);
      toastTimerRef.current = null;
    }, 950);
  }, []);

  const resetGame = useCallback(
    (targetDeck: DeckId = deckId, withSound = true) => {
      clearPendingTimers();
      const nextSeed = roundSeed + 1;
      setRoundSeed(nextSeed);
      setDeckId(targetDeck);
      setCards(createShuffledDeck(targetDeck, nextSeed));
      setFlippedIds([]);
      setStatus('IDLE');
      setMoves(0);
      setSeconds(0);
      setScore(0);
      setStreak(0);
      setIsLocked(false);
      setShowVictoryModal(false);
      setIsNewBest(false);
      setScoreToast(null);
      if (withSound) {
        playRestartSound(muted);
      }
    },
    [clearPendingTimers, deckId, muted, roundSeed]
  );

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      saveSoundMuted(next);
      return next;
    });
  }, []);

  const handleCardFlip = useCallback(
    (cardId: string) => {
      if (isLocked || status === 'WON') return;

      const targetCard = cards.find((c) => c.id === cardId);
      if (!targetCard || targetCard.isFlipped || targetCard.isMatched) return;
      if (flippedIds.includes(cardId) || flippedIds.length >= 2) return;

      // Start the timer when the player makes their first flip
      if (status === 'IDLE') {
        setStatus('PLAYING');
      }

      playFlipSound(muted);

      const nextCards = cards.map((card) =>
        card.id === cardId ? { ...card, isFlipped: true, isMismatched: false } : card
      );
      const nextFlipped = [...flippedIds, cardId];

      setCards(nextCards);
      setFlippedIds(nextFlipped);

      if (nextFlipped.length < 2) return;

      const [firstId, secondId] = nextFlipped;
      const firstCard = nextCards.find((c) => c.id === firstId);
      const secondCard = nextCards.find((c) => c.id === secondId);
      if (!firstCard || !secondCard) return;

      const nextMoves = moves + 1;
      setMoves(nextMoves);

      if (firstCard.pairId === secondCard.pairId) {
        // Matching pair found!
        const nextStreak = streak + 1;
        const pointsEarned = 100 + (nextStreak - 1) * 25;
        const nextScore = score + pointsEarned;

        setStreak(nextStreak);
        setScore(nextScore);
        setFlippedIds([]);

        const matchedCards = nextCards.map((card) =>
          card.pairId === firstCard.pairId
            ? { ...card, isFlipped: true, isMatched: true, isMismatched: false }
            : card
        );
        setCards(matchedCards);

        playMatchSound(muted, nextStreak);
        triggerToast(
          nextStreak > 1 ? `+${pointsEarned} · ${nextStreak}x streak` : `+${pointsEarned}`,
          'positive'
        );

        const allMatched = matchedCards.every((card) => card.isMatched);
        if (allMatched) {
          setStatus('WON');
          const { records, isNewBest: brokeRecord } = saveBestRecord(deckId, {
            score: nextScore,
            moves: nextMoves,
            seconds,
          });
          setBestRecords(records);
          setIsNewBest(brokeRecord);

          victoryTimerRef.current = window.setTimeout(() => {
            playVictorySound(muted);
            setShowVictoryModal(true);
            victoryTimerRef.current = null;
          }, VICTORY_MODAL_DELAY_MS);
        }
      } else {
        // Mismatch: keep visible briefly, shake subtly, then flip back
        setIsLocked(true);
        setStreak(0);
        setScore((prev) => {
          const updated = Math.max(0, prev - 10);
          return updated;
        });

        setCards(
          nextCards.map((card) =>
            card.id === firstId || card.id === secondId
              ? { ...card, isMismatched: true }
              : card
          )
        );
        playMismatchSound(muted);
        if (score > 0) {
          triggerToast('-10', 'negative');
        }

        mismatchTimerRef.current = window.setTimeout(() => {
          setCards((prevCards) =>
            prevCards.map((card) =>
              card.id === firstId || card.id === secondId
                ? { ...card, isFlipped: false, isMismatched: false }
                : card
            )
          );
          setFlippedIds([]);
          setIsLocked(false);
          mismatchTimerRef.current = null;
        }, MISMATCH_DELAY_MS);
      }
    },
    [
      cards,
      deckId,
      flippedIds,
      isLocked,
      moves,
      muted,
      score,
      seconds,
      status,
      streak,
      triggerToast,
    ]
  );

  // Allow keyboard shortcut 'R' to restart quickly when not in a text field
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key.toLowerCase() === 'r') {
        event.preventDefault();
        resetGame(deckId);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [deckId, resetGame]);

  return (
    <div className="flex min-h-dvh flex-col">
      <ConfettiCanvas active={showVictoryModal} />

      {/* Clean single-row top bar */}
      <header className="w-full border-b border-slate-200/75 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="font-display text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 sm:text-2xl">
            Flip &amp; Match
          </div>

          <div className="flex items-center gap-2 shrink-0 sm:gap-3">
            <button
              type="button"
              onClick={handleToggleMute}
              aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
              aria-pressed={!muted}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2 cursor-pointer"
            >
              {muted ? <VolumeX className="h-4.5 w-4.5" /> : <Volume2 className="h-4.5 w-4.5" />}
            </button>

            <button
              type="button"
              onClick={() => resetGame(deckId)}
              className="inline-flex h-10 items-center gap-2 whitespace-nowrap shrink-0 rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white transition-colors hover:bg-slate-800 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              Restart Game
            </button>
          </div>
        </div>
      </header>

      {/* Main game workspace */}
      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center px-4 py-5 sm:px-6 sm:py-7">
        {/* Compact theme selector & helper line */}
        <div className="mb-4 flex w-full flex-col items-center gap-2.5 sm:mb-5">
          <div
            role="group"
            aria-label="Choose emoji deck theme"
            className="grid w-full grid-cols-4 gap-1 rounded-2xl bg-slate-200/70 p-1 sm:w-auto sm:inline-flex"
          >
            {DECK_THEMES.map((item) => {
              const active = item.id === deckId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (item.id !== deckId) {
                      resetGame(item.id);
                    }
                  }}
                  aria-pressed={active}
                  className={`inline-flex flex-col items-center justify-center gap-0.5 whitespace-nowrap rounded-xl px-1.5 py-2 text-[11px] font-semibold transition-all sm:flex-row sm:gap-1.5 sm:px-3.5 sm:text-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                    active
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span aria-hidden="true" className="text-sm sm:text-base">
                    {item.preview}
                  </span>
                  <span>{item.name}</span>
                </button>
              );
            })}
          </div>

          <p className="text-center text-xs font-medium text-slate-500 sm:text-sm">
            {status === 'IDLE'
              ? 'Flip any card to start the timer and match all 8 pairs.'
              : status === 'PLAYING'
                ? streak >= 2
                  ? `${streak} matches in a row — keep going!`
                  : 'Find all matching emoji pairs in the fewest moves.'
                : 'Board cleared! Start a fresh round anytime.'}
          </p>
        </div>

        {/* Clean unboxed HUD metrics strip + progress bar */}
        <section
          aria-label="Game statistics"
          className="relative mb-4 w-full rounded-2xl bg-white/95 px-4 py-3.5 shadow-[0_10px_30px_-14px_rgba(15,23,42,0.18)] sm:mb-5 sm:px-6"
        >
          {/* Floating score feedback toast */}
          {scoreToast && (
            <div
              key={scoreToast.id}
              aria-live="polite"
              className={`animate-float-score pointer-events-none absolute -top-2 left-1/2 z-20 whitespace-nowrap font-display text-sm font-bold tracking-tight ${
                scoreToast.tone === 'positive' ? 'text-emerald-600' : 'text-rose-500'
              }`}
            >
              {scoreToast.text}
            </div>
          )}

          <div className="grid grid-cols-4 divide-x divide-slate-200/80 text-center">
            <div className="px-1.5">
              <div className="text-[11px] font-medium text-slate-500 sm:text-xs">Moves</div>
              <div className="font-display mt-0.5 text-xl font-bold tabular-nums text-slate-900 sm:text-2xl">
                {moves}
              </div>
            </div>

            <div className="px-1.5">
              <div className="text-[11px] font-medium text-slate-500 sm:text-xs">Time</div>
              <div className="font-display mt-0.5 text-xl font-bold tabular-nums text-slate-900 sm:text-2xl">
                {formatTime(seconds)}
              </div>
            </div>

            <div className="px-1.5">
              <div className="text-[11px] font-medium text-slate-500 sm:text-xs">Score</div>
              <div
                className={`font-display mt-0.5 text-xl font-bold tabular-nums sm:text-2xl ${theme.accentClass}`}
              >
                {score}
              </div>
            </div>

            <div className="px-1.5">
              <div className="text-[11px] font-medium text-slate-500 sm:text-xs">Pairs</div>
              <div className="font-display mt-0.5 text-xl font-bold tabular-nums text-slate-900 sm:text-2xl">
                {matchedPairs}/{TOTAL_PAIRS}
              </div>
            </div>
          </div>

          {/* Smooth progress indicator */}
          <div className="mt-3.5">
            <div
              role="progressbar"
              aria-label="Matching progress"
              aria-valuemin={0}
              aria-valuemax={TOTAL_PAIRS}
              aria-valuenow={matchedPairs}
              className="h-2 w-full overflow-hidden rounded-full bg-slate-100"
            >
              <div
                className={`h-full w-full origin-left rounded-full transition-transform duration-300 ease-out ${theme.progressBarClass}`}
                style={{ transform: `scaleX(${progressRatio})` }}
              />
            </div>
            <div className="mt-1.5 flex items-center justify-between text-[11px] font-medium text-slate-500">
              <span>{Math.round(progressRatio * 100)}% complete</span>
              {bestForDeck ? (
                <span>
                  Best <span className="tabular-nums text-slate-700">{bestForDeck.score} pts</span>
                  <span aria-hidden="true"> · </span>
                  <span className="tabular-nums text-slate-700">{bestForDeck.moves} moves</span>
                </span>
              ) : (
                <span>No best record yet</span>
              )}
            </div>
          </div>
        </section>

        {/* 4x4 responsive memory card board */}
        <section
          aria-label="Memory card board"
          className="w-full rounded-[1.75rem] bg-white/95 p-3 shadow-[0_18px_45px_-18px_rgba(15,23,42,0.22)] sm:p-4"
        >
          <div className="grid grid-cols-4 gap-2.5 sm:gap-3.5">
            {cards.map((card, index) => (
              <MemoryCard
                key={card.id}
                card={card}
                index={index}
                theme={theme}
                disabled={isLocked || status === 'WON'}
                onFlip={handleCardFlip}
              />
            ))}
          </div>
        </section>

        <p className="mt-4 text-center text-xs text-slate-500">
          Match all 8 pairs to win
          <span aria-hidden="true"> · </span>
          Press <kbd className="rounded border border-slate-300 bg-white px-1.5 py-0.5 font-sans text-[11px] font-semibold text-slate-600">R</kbd> to restart
        </p>
      </main>

      <VictoryModal
        open={showVictoryModal}
        score={score}
        moves={moves}
        seconds={seconds}
        deckId={deckId}
        bestRecord={bestForDeck}
        isNewBest={isNewBest}
        onPlayAgain={() => resetGame(deckId)}
        onSelectDeck={(nextDeckId) => resetGame(nextDeckId)}
      />
    </div>
  );
}
