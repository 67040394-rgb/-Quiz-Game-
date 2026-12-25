export type QuizCategoryId = 'science' | 'math' | 'general';

export interface QuizCategory {
  id: QuizCategoryId;
  title: string;
  subtitle: string;
  questionCount: number;
  accentFrom: string;
  accentTo: string;
  softBg: string;
  accentText: string;
}

export interface QuizQuestion {
  id: string;
  category: QuizCategoryId;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface PreparedQuestion extends QuizQuestion {
  shuffledOptions: string[];
  correctOptionIndex: number;
}

export interface AnsweredRecord {
  question: string;
  categoryTitle: string;
  selectedText: string | null;
  correctText: string;
  isCorrect: boolean;
  timedOut: boolean;
  explanation: string;
  timeUsed: number;
}

export interface HighScoreEntry {
  score: number;
  playerName: string;
  updatedAt: string;
}

export interface HighScoreStore {
  overall: HighScoreEntry | null;
  byCategory: Partial<Record<QuizCategoryId, HighScoreEntry>>;
}

export type GameScreen = 'welcome' | 'playing' | 'summary';
