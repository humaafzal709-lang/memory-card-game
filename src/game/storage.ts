import type { BestRecord, DeckId } from './decks.ts';

const BEST_RECORDS_KEY = 'flip_match_best_records_v1';
const SOUND_MUTED_KEY = 'flip_match_sound_muted_v1';

type BestRecordsMap = Partial<Record<DeckId, BestRecord>>;

export function loadBestRecords(): BestRecordsMap {
  try {
    const raw = window.localStorage.getItem(BEST_RECORDS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (parsed && typeof parsed === 'object') {
      return parsed as BestRecordsMap;
    }
    return {};
  } catch {
    return {};
  }
}

export function saveBestRecord(deckId: DeckId, candidate: BestRecord): {
  records: BestRecordsMap;
  isNewBest: boolean;
} {
  const current = loadBestRecords();
  const existing = current[deckId];
  const isBetter =
    !existing ||
    candidate.score > existing.score ||
    (candidate.score === existing.score && candidate.moves < existing.moves) ||
    (candidate.score === existing.score &&
      candidate.moves === existing.moves &&
      candidate.seconds < existing.seconds);

  if (!isBetter) {
    return { records: current, isNewBest: false };
  }

  const next: BestRecordsMap = {
    ...current,
    [deckId]: candidate,
  };

  try {
    window.localStorage.setItem(BEST_RECORDS_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota or private browsing errors
  }

  return { records: next, isNewBest: true };
}

export function loadSoundMuted(): boolean {
  try {
    return window.localStorage.getItem(SOUND_MUTED_KEY) === 'true';
  } catch {
    return false;
  }
}

export function saveSoundMuted(muted: boolean): void {
  try {
    window.localStorage.setItem(SOUND_MUTED_KEY, String(muted));
  } catch {
    // Ignore storage errors
  }
}
