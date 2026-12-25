import type { HighScoreStore, QuizCategoryId } from '../types/quiz';

const HIGH_SCORE_KEY = 'thai_quiz_high_scores_v1';
const PLAYER_NAME_KEY = 'thai_quiz_player_name_v1';
const MUTE_KEY = 'thai_quiz_muted_v1';

const EMPTY_STORE: HighScoreStore = {
  overall: null,
  byCategory: {},
};

export function loadHighScores(): HighScoreStore {
  try {
    const raw = localStorage.getItem(HIGH_SCORE_KEY);
    if (!raw) return EMPTY_STORE;
    const parsed = JSON.parse(raw) as HighScoreStore;
    return {
      overall: parsed?.overall ?? null,
      byCategory: parsed?.byCategory ?? {},
    };
  } catch {
    return EMPTY_STORE;
  }
}

export function saveHighScore(
  categoryId: QuizCategoryId,
  score: number,
  playerName: string,
): { store: HighScoreStore; isNewOverall: boolean; isNewCategory: boolean } {
  const store = loadHighScores();
  const safeName = playerName.trim() || 'ผู้เล่น';
  const entry = {
    score,
    playerName: safeName,
    updatedAt: new Date().toISOString(),
  };

  let isNewOverall = false;
  let isNewCategory = false;

  if (!store.overall || score > store.overall.score) {
    store.overall = entry;
    isNewOverall = true;
  }

  const prevCat = store.byCategory[categoryId];
  if (!prevCat || score > prevCat.score) {
    store.byCategory[categoryId] = entry;
    isNewCategory = true;
  }

  try {
    localStorage.setItem(HIGH_SCORE_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage quota errors
  }

  return { store, isNewOverall, isNewCategory };
}

export function loadPlayerName(): string {
  try {
    return localStorage.getItem(PLAYER_NAME_KEY) || '';
  } catch {
    return '';
  }
}

export function savePlayerName(name: string): void {
  try {
    localStorage.setItem(PLAYER_NAME_KEY, name.trim());
  } catch {
    // Ignore storage quota errors
  }
}

export function loadMutePreference(): boolean {
  try {
    return localStorage.getItem(MUTE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function saveMutePreference(muted: boolean): void {
  try {
    localStorage.setItem(MUTE_KEY, String(muted));
  } catch {
    // Ignore storage quota errors
  }
}
