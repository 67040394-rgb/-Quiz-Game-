import { type FormEvent } from 'react';
import {
  ArrowRight,
  Calculator,
  Check,
  Clock,
  FlaskConical,
  Globe2,
  Play,
  Trophy,
  UserRound,
} from 'lucide-react';
import {
  POINTS_PER_CORRECT,
  QUESTION_TIME_LIMIT,
  QUIZ_CATEGORIES,
  QUIZ_LENGTH,
} from '../data/quizData';
import type { HighScoreStore, QuizCategoryId } from '../types/quiz';

interface WelcomeScreenProps {
  playerName: string;
  onPlayerNameChange: (name: string) => void;
  selectedCategory: QuizCategoryId;
  onSelectCategory: (id: QuizCategoryId) => void;
  onStart: () => void;
  highScores: HighScoreStore;
  nameError: string;
}

const CATEGORY_ICONS: Record<QuizCategoryId, typeof FlaskConical> = {
  science: FlaskConical,
  math: Calculator,
  general: Globe2,
};

export function WelcomeScreen({
  playerName,
  onPlayerNameChange,
  selectedCategory,
  onSelectCategory,
  onStart,
  highScores,
  nameError,
}: WelcomeScreenProps) {
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onStart();
  };

  return (
    <div className="mx-auto w-full max-w-3xl animate-quiz-in px-4 pb-12 pt-6 sm:px-6 sm:pt-10">
      {/* Intro Hero */}
      <div className="mb-8 text-center sm:mb-10">
        <h1
          className="text-3xl font-bold leading-tight tracking-tight text-quiz-ink sm:text-5xl"
          style={{ fontFamily: 'var(--font-display)', textWrap: 'balance' }}
        >
          ทดสอบความรู้ สะสมคะแนน
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-base leading-relaxed text-quiz-muted sm:text-lg">
          เลือกหมวดหมู่ที่ชอบ แล้วท้าทายตัวเองกับคำถามสุ่ม {QUIZ_LENGTH} ข้อ พร้อมเฉลยเข้าใจง่ายทุกข้อ
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-sm font-medium text-quiz-muted">
          <span className="inline-flex items-center gap-1.5 tabular-nums">
            <Clock className="h-4 w-4 text-quiz-blue" aria-hidden="true" />
            ข้อละ {QUESTION_TIME_LIMIT} วินาที
          </span>
          <span aria-hidden="true" className="text-quiz-line">
            |
          </span>
          <span className="tabular-nums">
            ตอบถูก +{POINTS_PER_CORRECT} คะแนน
          </span>
          {highScores.overall && (
            <>
              <span aria-hidden="true" className="text-quiz-line">
                |
              </span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-quiz-purple tabular-nums">
                <Trophy className="h-4 w-4" aria-hidden="true" />
                สถิติสูงสุด {highScores.overall.score} คะแนน ({highScores.overall.playerName})
              </span>
            </>
          )}
        </div>
      </div>

      {/* Main Setup Card */}
      <form
        onSubmit={handleSubmit}
        className="quiz-card-shadow rounded-3xl border border-quiz-line bg-quiz-surface p-5 sm:p-8"
      >
        {/* Step 1: Nickname */}
        <div>
          <label
            htmlFor="player-nickname"
            className="mb-2 block text-base font-semibold text-quiz-ink"
          >
            1. กรอกชื่อเล่นของคุณ
          </label>
          <div className="relative">
            <UserRound
              className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-quiz-muted"
              aria-hidden="true"
            />
            <input
              id="player-nickname"
              type="text"
              value={playerName}
              onChange={(e) => onPlayerNameChange(e.target.value)}
              maxLength={24}
              placeholder="เช่น น้องฟ้า, พี่มิน, ก้อง"
              autoComplete="nickname"
              className={`min-h-[54px] w-full rounded-2xl border bg-[#F8FAFF] pl-12 pr-4 text-base font-medium text-quiz-ink placeholder:text-quiz-muted/65 transition-colors focus:bg-white focus:outline-none focus:ring-4 ${
                nameError
                  ? 'border-quiz-red focus:border-quiz-red focus:ring-quiz-red/15'
                  : 'border-quiz-line focus:border-quiz-blue focus:ring-quiz-blue/15'
              }`}
            />
          </div>
          {nameError && (
            <p className="mt-2 text-sm font-medium text-quiz-red" role="alert">
              {nameError}
            </p>
          )}
        </div>

        {/* Step 2: Category Selection */}
        <div className="mt-7">
          <span className="mb-3 block text-base font-semibold text-quiz-ink">
            2. เลือกหมวดหมู่คำถาม
          </span>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {QUIZ_CATEGORIES.map((category) => {
              const Icon = CATEGORY_ICONS[category.id];
              const isSelected = selectedCategory === category.id;
              const bestForCat = highScores.byCategory[category.id];

              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => onSelectCategory(category.id)}
                  aria-pressed={isSelected}
                  className={`group relative flex flex-col items-start rounded-2xl border-2 p-4 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-quiz-blue/20 ${
                    isSelected
                      ? 'border-quiz-blue bg-[#F4F7FF] shadow-sm'
                      : 'border-quiz-line bg-white hover:border-quiz-blue/45 hover:bg-[#FAFBFD]'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <div
                      className="flex h-11 w-11 items-center justify-center rounded-xl text-white shadow-sm transition-transform duration-150 group-hover:scale-105"
                      style={{
                        backgroundImage: `linear-gradient(135deg, ${category.accentFrom}, ${category.accentTo})`,
                      }}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    {isSelected && (
                      <span
                        className="flex h-6 w-6 items-center justify-center rounded-full bg-quiz-blue text-white"
                        aria-hidden="true"
                      >
                        <Check className="h-3.5 w-3.5 stroke-[2.75]" />
                      </span>
                    )}
                  </div>

                  <span
                    className="mt-3.5 text-base font-semibold leading-snug text-quiz-ink"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {category.title}
                  </span>
                  <span className="mt-1 text-xs leading-relaxed text-quiz-muted">
                    {category.subtitle}
                  </span>

                  <div className="mt-3 flex w-full items-center justify-between border-t border-quiz-line/80 pt-2.5 text-xs font-medium text-quiz-muted tabular-nums">
                    <span>คลัง {category.questionCount} ข้อ</span>
                    <span className={bestForCat ? 'font-semibold text-quiz-purple' : ''}>
                      {bestForCat ? `สูงสุด ${bestForCat.score}` : 'ยังไม่เคยเล่น'}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Start Button */}
        <div className="mt-8">
          <button
            type="submit"
            className="quiz-primary-gradient flex min-h-[58px] w-full items-center justify-center gap-2.5 rounded-2xl px-6 py-3.5 text-lg font-semibold text-white shadow-lg shadow-blue-600/20 transition-all duration-150 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-quiz-blue/30"
          >
            <Play className="h-5 w-5 fill-current" aria-hidden="true" />
            <span>เริ่มเกม</span>
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </button>
          <p className="mt-3 text-center text-xs text-quiz-muted">
            ระบบจะสุ่มคำถาม {QUIZ_LENGTH} ข้อจากหมวดที่เลือก พร้อมบันทึกคะแนนสูงสุดอัตโนมัติในเบราว์เซอร์
          </p>
        </div>
      </form>
    </div>
  );
}
