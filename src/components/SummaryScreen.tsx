import { useState } from 'react';
import {
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Home,
  RotateCcw,
  Trophy,
  XCircle,
} from 'lucide-react';
import {
  getSkillLevel,
  POINTS_PER_CORRECT,
  QUIZ_LENGTH,
} from '../data/quizData';
import type { AnsweredRecord, HighScoreStore, QuizCategory } from '../types/quiz';
import { ConfettiCanvas } from './ConfettiCanvas';

interface SummaryScreenProps {
  playerName: string;
  category: QuizCategory;
  score: number;
  records: AnsweredRecord[];
  highScores: HighScoreStore;
  isNewOverallRecord: boolean;
  isNewCategoryRecord: boolean;
  onPlayAgain: () => void;
  onGoHome: () => void;
}

export function SummaryScreen({
  playerName,
  category,
  score,
  records,
  highScores,
  isNewOverallRecord,
  isNewCategoryRecord,
  onPlayAgain,
  onGoHome,
}: SummaryScreenProps) {
  const [showReview, setShowReview] = useState(false);

  const maxScore = QUIZ_LENGTH * POINTS_PER_CORRECT;
  const correctCount = records.filter((r) => r.isCorrect).length;
  const timeoutCount = records.filter((r) => r.timedOut).length;
  const wrongCount = records.length - correctCount - timeoutCount;
  const level = getSkillLevel(score);
  const categoryBest = highScores.byCategory[category.id]?.score ?? score;

  return (
    <div className="mx-auto w-full max-w-3xl animate-quiz-in px-4 pb-14 pt-6 sm:px-6 sm:pt-10">
      <ConfettiCanvas intensity={level.celebrate} />

      <div className="quiz-card-shadow overflow-hidden rounded-3xl border border-quiz-line bg-quiz-surface">
        {/* Top Banner */}
        <div
          className="px-6 py-8 text-center text-white sm:px-10 sm:py-10"
          style={{
            backgroundImage: 'linear-gradient(135deg, #2563EB 0%, #6D28D9 100%)',
          }}
        >
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-sm">
            <Award className="h-9 w-9 text-white" aria-hidden="true" />
          </div>

          <p className="mt-4 text-sm font-medium text-white/85">
            สรุปผลการแข่งขัน · {category.title}
          </p>
          <h1
            className="mt-1 text-2xl font-bold sm:text-3xl"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            เยี่ยมมาก {playerName}!
          </h1>

          <div className="mt-5 flex items-baseline justify-center gap-2 tabular-nums">
            <span
              className="text-6xl font-bold leading-none sm:text-7xl"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {score}
            </span>
            <span className="text-xl font-medium text-white/80">/ {maxScore}</span>
          </div>
          <p className="mt-2 text-sm text-white/90">คะแนนรวมที่ทำได้</p>

          {(isNewOverallRecord || isNewCategoryRecord) && (
            <p className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-white/20 px-3.5 py-1.5 text-sm font-semibold text-white">
              <Trophy className="h-4 w-4" aria-hidden="true" />
              {isNewOverallRecord ? 'ทำลายสถิติคะแนนสูงสุดใหม่!' : 'สถิติใหม่ในหมวดนี้!'}
            </p>
          )}
        </div>

        {/* Body */}
        <div className="p-5 sm:p-8">
          {/* Skill Level Card */}
          <div
            className="rounded-2xl border p-4 text-center sm:p-5"
            style={{
              backgroundColor: level.badgeBg,
              borderColor: `${level.badgeColor}33`,
            }}
          >
            <p
              className="text-lg font-bold"
              style={{ color: level.badgeColor, fontFamily: 'var(--font-display)' }}
            >
              {level.label}
            </p>
            <p className="mt-1 text-sm text-quiz-ink/85">{level.description}</p>
          </div>

          {/* Stats Breakdown */}
          <div className="mt-6 grid grid-cols-3 gap-3 text-center">
            <div className="rounded-2xl border border-quiz-line bg-[#FAFBFD] p-4">
              <CheckCircle2
                className="mx-auto h-5 w-5 text-quiz-green"
                aria-hidden="true"
              />
              <p className="mt-2 text-2xl font-bold text-quiz-ink tabular-nums">
                {correctCount}
              </p>
              <p className="text-xs font-medium text-quiz-muted">ตอบถูก</p>
            </div>
            <div className="rounded-2xl border border-quiz-line bg-[#FAFBFD] p-4">
              <XCircle
                className="mx-auto h-5 w-5 text-quiz-red"
                aria-hidden="true"
              />
              <p className="mt-2 text-2xl font-bold text-quiz-ink tabular-nums">
                {wrongCount}
              </p>
              <p className="text-xs font-medium text-quiz-muted">ตอบผิด</p>
            </div>
            <div className="rounded-2xl border border-quiz-line bg-[#FAFBFD] p-4">
              <Clock
                className="mx-auto h-5 w-5 text-quiz-amber"
                aria-hidden="true"
              />
              <p className="mt-2 text-2xl font-bold text-quiz-ink tabular-nums">
                {timeoutCount}
              </p>
              <p className="text-xs font-medium text-quiz-muted">หมดเวลา</p>
            </div>
          </div>

          {/* High Score Summary */}
          <div className="mt-5 flex flex-col items-center justify-between gap-2 rounded-2xl border border-quiz-line bg-white px-5 py-3.5 text-sm sm:flex-row">
            <span className="flex items-center gap-2 font-medium text-quiz-muted">
              <Trophy className="h-4 w-4 text-quiz-purple" aria-hidden="true" />
              คะแนนสูงสุดหมวด{category.title}:{' '}
              <strong className="text-quiz-ink tabular-nums">{categoryBest} คะแนน</strong>
            </span>
            {highScores.overall && (
              <span className="text-quiz-muted tabular-nums">
                สูงสุดรวมทุกหมวด:{' '}
                <strong className="text-quiz-purple">
                  {highScores.overall.score} ({highScores.overall.playerName})
                </strong>
              </span>
            )}
          </div>

          {/* Action Buttons */}
          <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={onPlayAgain}
              className="quiz-primary-gradient flex min-h-[54px] items-center justify-center gap-2 rounded-2xl px-6 py-3 text-base font-semibold text-white shadow-lg shadow-blue-600/20 transition-all duration-150 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-quiz-blue/30"
            >
              <RotateCcw className="h-5 w-5" aria-hidden="true" />
              <span>เล่นใหม่</span>
            </button>
            <button
              type="button"
              onClick={onGoHome}
              className="flex min-h-[54px] items-center justify-center gap-2 rounded-2xl border-2 border-quiz-line bg-white px-6 py-3 text-base font-semibold text-quiz-ink transition-all duration-150 hover:border-quiz-blue/45 hover:bg-[#F5F8FF] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-quiz-blue/20"
            >
              <Home className="h-5 w-5" aria-hidden="true" />
              <span>เปลี่ยนหมวดหมู่</span>
            </button>
          </div>

          {/* Review Toggle */}
          <div className="mt-6 border-t border-quiz-line pt-5">
            <button
              type="button"
              onClick={() => setShowReview((v) => !v)}
              aria-expanded={showReview}
              className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm font-semibold text-quiz-blue transition-colors hover:bg-[#F2F6FF]"
            >
              <span>ทบทวนคำตอบทั้งหมด ({records.length} ข้อ)</span>
              {showReview ? (
                <ChevronUp className="h-4 w-4" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-4 w-4" aria-hidden="true" />
              )}
            </button>

            {showReview && (
              <div className="mt-3 divide-y divide-quiz-line/80 rounded-2xl border border-quiz-line bg-[#FAFBFD]">
                {records.map((rec, idx) => (
                  <div key={`${rec.question}-${idx}`} className="p-4 text-sm">
                    <div className="flex items-start justify-between gap-3">
                      <p className="font-semibold text-quiz-ink">
                        {idx + 1}. {rec.question}
                      </p>
                      <span
                        className={`shrink-0 text-xs font-bold ${
                          rec.timedOut
                            ? 'text-quiz-amber'
                            : rec.isCorrect
                              ? 'text-quiz-green'
                              : 'text-quiz-red'
                        }`}
                      >
                        {rec.timedOut ? 'หมดเวลา' : rec.isCorrect ? '+10' : 'ผิด'}
                      </span>
                    </div>
                    {!rec.isCorrect && rec.selectedText && (
                      <p className="mt-1.5 text-quiz-red">
                        คำตอบที่เลือก: {rec.selectedText}
                      </p>
                    )}
                    <p className="mt-1 text-[#095E40]">
                      เฉลย: <strong>{rec.correctText}</strong>
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-quiz-muted">
                      {rec.explanation}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
