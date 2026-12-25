import { useEffect } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Lightbulb,
  Trophy,
  XCircle,
} from 'lucide-react';
import {
  POINTS_PER_CORRECT,
  QUESTION_TIME_LIMIT,
  QUIZ_LENGTH,
} from '../data/quizData';
import type { PreparedQuestion, QuizCategory } from '../types/quiz';

interface QuizScreenProps {
  playerName: string;
  category: QuizCategory;
  question: PreparedQuestion;
  questionIndex: number;
  score: number;
  timeLeft: number;
  selectedOption: number | null;
  timedOut: boolean;
  onSelectOption: (index: number) => void;
  onNext: () => void;
  onQuitToHome: () => void;
}

const CHOICE_LABELS = ['ก', 'ข', 'ค', 'ง'];

export function QuizScreen({
  playerName,
  category,
  question,
  questionIndex,
  score,
  timeLeft,
  selectedOption,
  timedOut,
  onSelectOption,
  onNext,
  onQuitToHome,
}: QuizScreenProps) {
  const isAnswered = selectedOption !== null || timedOut;
  const isCorrect = selectedOption === question.correctOptionIndex;
  const progressPercent = ((questionIndex + (isAnswered ? 1 : 0)) / QUIZ_LENGTH) * 100;
  const timerPercent = Math.max(0, Math.min(100, (timeLeft / QUESTION_TIME_LIMIT) * 100));

  const isWarningTime = timeLeft <= 10 && timeLeft > 5 && !isAnswered;
  const isCriticalTime = timeLeft <= 5 && !isAnswered;

  const timerColor = isCriticalTime
    ? '#C82842'
    : isWarningTime
      ? '#B45309'
      : '#2563EB';

  const timerBg = isCriticalTime
    ? '#FDF0F2'
    : isWarningTime
      ? '#FFF7EB'
      : '#EFF6FF';

  // Keyboard shortcuts: 1-4 to pick choice, Enter/Space to go next
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (!isAnswered) {
        if (['1', '2', '3', '4'].includes(e.key)) {
          e.preventDefault();
          onSelectOption(Number(e.key) - 1);
        }
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onNext();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isAnswered, onSelectOption, onNext]);

  return (
    <div className="mx-auto w-full max-w-3xl animate-quiz-in px-4 pb-12 pt-4 sm:px-6 sm:pt-8">
      {/* Status Strip */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 text-sm font-medium text-quiz-muted">
          <button
            type="button"
            onClick={onQuitToHome}
            className="underline-offset-4 transition-colors hover:text-quiz-blue hover:underline whitespace-nowrap"
          >
            เปลี่ยนหมวด
          </button>
          <span aria-hidden="true" className="text-quiz-line">
            |
          </span>
          <span className="truncate max-w-[160px] text-quiz-ink font-semibold">
            {playerName}
          </span>
        </div>

        <div className="flex items-center gap-4">
          {/* Score Counter */}
          <div className="relative flex items-center gap-1.5 text-sm font-semibold text-quiz-purple tabular-nums">
            <Trophy className="h-4 w-4" aria-hidden="true" />
            <span>{score} คะแนน</span>
            {isAnswered && isCorrect && (
              <span
                key={`float-${questionIndex}`}
                className="animate-score-float pointer-events-none absolute -top-5 right-0 whitespace-nowrap text-xs font-bold text-quiz-green"
              >
                +{POINTS_PER_CORRECT}
              </span>
            )}
          </div>

          {/* Countdown Timer */}
          <div
            className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-semibold tabular-nums transition-colors ${
              isCriticalTime ? 'animate-timer-urgent' : ''
            }`}
            style={{ backgroundColor: timerBg, color: timerColor }}
            aria-live="polite"
            aria-label={`เหลือเวลา ${timeLeft} วินาที`}
          >
            <Clock className="h-4 w-4" aria-hidden="true" />
            <span style={{ fontFamily: 'var(--font-mono)' }}>{timeLeft}</span>
            <span className="text-xs font-medium">วินาที</span>
          </div>
        </div>
      </div>

      {/* Progress Track */}
      <div className="mb-5">
        <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-quiz-muted tabular-nums">
          <span>
            ข้อที่ {questionIndex + 1} จาก {QUIZ_LENGTH}
          </span>
          <span>{category.title}</span>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-quiz-line/80">
          <div
            className="h-full rounded-full transition-all duration-300 ease-out"
            style={{
              width: `${progressPercent}%`,
              backgroundImage: 'linear-gradient(90deg, #2563EB, #7C3AED)',
            }}
          />
        </div>
      </div>

      {/* Main Question Card */}
      <div
        key={question.id}
        className="quiz-card-shadow animate-quiz-in overflow-hidden rounded-3xl border border-quiz-line bg-quiz-surface"
      >
        {/* Top Countdown Bar inside Card */}
        <div className="h-1.5 w-full bg-quiz-line/50">
          <div
            className="h-full transition-all duration-500 ease-linear"
            style={{
              width: `${timerPercent}%`,
              backgroundColor: timerColor,
            }}
          />
        </div>

        <div className="p-5 sm:p-8">
          <h2
            className="text-xl font-semibold leading-snug text-quiz-ink sm:text-2xl"
            style={{ fontFamily: 'var(--font-display)', textWrap: 'balance' }}
          >
            {question.question}
          </h2>

          {/* Options Grid */}
          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {question.shuffledOptions.map((optionText, idx) => {
              const isSelected = selectedOption === idx;
              const isCorrectOption = idx === question.correctOptionIndex;

              let buttonStyle =
                'border-quiz-line bg-[#FAFBFD] text-quiz-ink hover:border-quiz-blue hover:bg-[#F2F6FF]';
              let labelBadgeStyle = 'bg-white text-quiz-blue border border-quiz-line';
              let animationClass = '';

              if (isAnswered) {
                if (isCorrectOption) {
                  buttonStyle =
                    'border-quiz-green bg-quiz-green-bg text-[#095E40] font-semibold';
                  labelBadgeStyle = 'bg-quiz-green text-white border-transparent';
                  animationClass = isSelected ? 'animate-correct-pop' : '';
                } else if (isSelected && !isCorrectOption) {
                  buttonStyle =
                    'border-quiz-red bg-quiz-red-bg text-quiz-red font-semibold';
                  labelBadgeStyle = 'bg-quiz-red text-white border-transparent';
                  animationClass = 'animate-wrong-shake';
                } else {
                  buttonStyle = 'border-quiz-line/70 bg-white/70 text-quiz-muted opacity-65';
                  labelBadgeStyle = 'bg-quiz-canvas text-quiz-muted border border-quiz-line/70';
                }
              }

              return (
                <button
                  key={`${question.id}-opt-${idx}`}
                  type="button"
                  disabled={isAnswered}
                  onClick={() => onSelectOption(idx)}
                  className={`flex min-h-[60px] w-full items-center gap-3.5 rounded-2xl border-2 px-4 py-3 text-left text-base leading-snug transition-all duration-150 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-quiz-blue/25 disabled:cursor-default ${buttonStyle} ${animationClass}`}
                >
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-bold transition-colors ${labelBadgeStyle}`}
                  >
                    {CHOICE_LABELS[idx]}
                  </span>
                  <span className="flex-1">{optionText}</span>
                  {isAnswered && isCorrectOption && (
                    <CheckCircle2
                      className="h-5 w-5 shrink-0 text-quiz-green"
                      aria-label="คำตอบที่ถูกต้อง"
                    />
                  )}
                  {isAnswered && isSelected && !isCorrectOption && (
                    <XCircle
                      className="h-5 w-5 shrink-0 text-quiz-red"
                      aria-label="คำตอบไม่ถูกต้อง"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Instant Feedback & Explanation */}
          {isAnswered && (
            <div
              className={`animate-quiz-in mt-6 rounded-2xl border p-4 sm:p-5 ${
                timedOut
                  ? 'border-quiz-amber-line bg-quiz-amber-bg'
                  : isCorrect
                    ? 'border-quiz-green-line bg-quiz-green-bg'
                    : 'border-quiz-red-line bg-quiz-red-bg'
              }`}
              role="status"
            >
              <div className="flex items-start gap-3">
                <div className="mt-0.5 shrink-0">
                  {timedOut ? (
                    <Clock className="h-5 w-5 text-quiz-amber" aria-hidden="true" />
                  ) : isCorrect ? (
                    <CheckCircle2 className="h-5 w-5 text-quiz-green" aria-hidden="true" />
                  ) : (
                    <XCircle className="h-5 w-5 text-quiz-red" aria-hidden="true" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p
                    className={`text-base font-bold ${
                      timedOut
                        ? 'text-quiz-amber'
                        : isCorrect
                          ? 'text-[#095E40]'
                          : 'text-quiz-red'
                    }`}
                  >
                    {timedOut
                      ? 'หมดเวลา! ไม่ได้รับคะแนนในข้อนี้'
                      : isCorrect
                        ? `เก่งมาก! ตอบถูกต้อง (+${POINTS_PER_CORRECT} คะแนน)`
                        : 'ตอบไม่ถูกต้อง — คำตอบที่ถูกคือข้อ ' + CHOICE_LABELS[question.correctOptionIndex]}
                  </p>
                  <p className="mt-1.5 flex items-start gap-1.5 text-sm leading-relaxed text-quiz-ink/90">
                    <Lightbulb
                      className="mt-0.5 h-4 w-4 shrink-0 text-quiz-blue"
                      aria-hidden="true"
                    />
                    <span>{question.explanation}</span>
                  </p>
                </div>
              </div>

              <div className="mt-4 flex justify-end">
                <button
                  type="button"
                  onClick={onNext}
                  className="quiz-primary-gradient flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl px-6 py-2.5 text-base font-semibold text-white shadow-md shadow-blue-600/15 transition-all duration-150 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-quiz-blue/30 sm:w-auto"
                >
                  <span>
                    {questionIndex + 1 === QUIZ_LENGTH ? 'ดูสรุปผลคะแนน' : 'ข้อถัดไป'}
                  </span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <p className="mt-4 hidden text-center text-xs text-quiz-muted sm:block">
        เคล็ดลับ: กดปุ่มตัวเลข 1–4 บนแป้นพิมพ์เพื่อเลือกคำตอบ และกด Enter เพื่อไปข้อถัดไปได้ทันที
      </p>
    </div>
  );
}
