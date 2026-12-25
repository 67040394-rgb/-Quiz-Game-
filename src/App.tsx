import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { QuizScreen } from './components/QuizScreen';
import { SummaryScreen } from './components/SummaryScreen';
import { WelcomeScreen } from './components/WelcomeScreen';
import {
  buildQuizRound,
  POINTS_PER_CORRECT,
  QUESTION_TIME_LIMIT,
  QUIZ_CATEGORIES,
} from './data/quizData';
import type {
  AnsweredRecord,
  GameScreen,
  HighScoreStore,
  PreparedQuestion,
  QuizCategoryId,
} from './types/quiz';
import {
  playCorrectSound,
  playVictorySound,
  playWrongSound,
} from './utils/sound';
import {
  loadHighScores,
  loadMutePreference,
  loadPlayerName,
  saveHighScore,
  saveMutePreference,
  savePlayerName,
} from './utils/storage';

export default function App() {
  const [screen, setScreen] = useState<GameScreen>('welcome');
  const [playerName, setPlayerName] = useState<string>(() => loadPlayerName());
  const [nameError, setNameError] = useState<string>('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<QuizCategoryId>('science');
  const [highScores, setHighScores] = useState<HighScoreStore>(() => loadHighScores());
  const [isMuted, setIsMuted] = useState<boolean>(() => loadMutePreference());

  // Round state
  const [questions, setQuestions] = useState<PreparedQuestion[]>([]);
  const [questionIndex, setQuestionIndex] = useState<number>(0);
  const [score, setScore] = useState<number>(0);
  const [timeLeft, setTimeLeft] = useState<number>(QUESTION_TIME_LIMIT);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [timedOut, setTimedOut] = useState<boolean>(false);
  const [records, setRecords] = useState<AnsweredRecord[]>([]);
  const [isNewOverallRecord, setIsNewOverallRecord] = useState<boolean>(false);
  const [isNewCategoryRecord, setIsNewCategoryRecord] = useState<boolean>(false);

  const hasRecordedCurrentRef = useRef<boolean>(false);

  const selectedCategory = useMemo(
    () => QUIZ_CATEGORIES.find((c) => c.id === selectedCategoryId) ?? QUIZ_CATEGORIES[0],
    [selectedCategoryId],
  );

  const currentQuestion = questions[questionIndex] ?? null;

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      saveMutePreference(next);
      return next;
    });
  }, []);

  const startRound = useCallback(
    (categoryId: QuizCategoryId, cleanName: string) => {
      const freshQuestions = buildQuizRound(categoryId);
      setQuestions(freshQuestions);
      setQuestionIndex(0);
      setScore(0);
      setTimeLeft(QUESTION_TIME_LIMIT);
      setSelectedOption(null);
      setTimedOut(false);
      setRecords([]);
      setIsNewOverallRecord(false);
      setIsNewCategoryRecord(false);
      hasRecordedCurrentRef.current = false;
      savePlayerName(cleanName);
      setScreen('playing');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [],
  );

  const handleStartFromWelcome = useCallback(() => {
    const cleanName = playerName.trim();
    if (!cleanName) {
      setNameError('กรุณากรอกชื่อเล่นก่อนเริ่มเล่นนะ');
      const input = document.getElementById('player-nickname');
      input?.focus();
      return;
    }
    setNameError('');
    setPlayerName(cleanName);
    startRound(selectedCategoryId, cleanName);
  }, [playerName, selectedCategoryId, startRound]);

  const handleSelectOption = useCallback(
    (optionIndex: number) => {
      if (
        screen !== 'playing' ||
        !currentQuestion ||
        selectedOption !== null ||
        timedOut ||
        hasRecordedCurrentRef.current
      ) {
        return;
      }

      hasRecordedCurrentRef.current = true;
      setSelectedOption(optionIndex);
      const isCorrect = optionIndex === currentQuestion.correctOptionIndex;

      if (isCorrect) {
        setScore((prev) => prev + POINTS_PER_CORRECT);
        if (!isMuted) playCorrectSound();
      } else {
        if (!isMuted) playWrongSound();
      }

      setRecords((prev) => [
        ...prev,
        {
          question: currentQuestion.question,
          categoryTitle: selectedCategory.title,
          selectedText: currentQuestion.shuffledOptions[optionIndex] ?? null,
          correctText: currentQuestion.shuffledOptions[currentQuestion.correctOptionIndex],
          isCorrect,
          timedOut: false,
          explanation: currentQuestion.explanation,
          timeUsed: Math.max(1, QUESTION_TIME_LIMIT - timeLeft),
        },
      ]);
    },
    [screen, currentQuestion, selectedOption, timedOut, isMuted, selectedCategory.title, timeLeft],
  );

  // 20-second per-question countdown timer
  useEffect(() => {
    if (screen !== 'playing' || !currentQuestion) return;
    if (selectedOption !== null || timedOut) return;

    const timerId = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timerId);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timerId);
  }, [screen, currentQuestion, questionIndex, selectedOption, timedOut]);

  // Handle timeout when timer reaches 0
  useEffect(() => {
    if (screen !== 'playing' || !currentQuestion) return;
    if (timeLeft !== 0 || selectedOption !== null || timedOut || hasRecordedCurrentRef.current) {
      return;
    }

    hasRecordedCurrentRef.current = true;
    setTimedOut(true);
    if (!isMuted) playWrongSound();

    setRecords((prev) => [
      ...prev,
      {
        question: currentQuestion.question,
        categoryTitle: selectedCategory.title,
        selectedText: null,
        correctText: currentQuestion.shuffledOptions[currentQuestion.correctOptionIndex],
        isCorrect: false,
        timedOut: true,
        explanation: currentQuestion.explanation,
        timeUsed: QUESTION_TIME_LIMIT,
      },
    ]);
  }, [screen, currentQuestion, timeLeft, selectedOption, timedOut, isMuted, selectedCategory.title]);

  const handleNext = useCallback(() => {
    if (questionIndex + 1 < questions.length) {
      hasRecordedCurrentRef.current = false;
      setQuestionIndex((prev) => prev + 1);
      setSelectedOption(null);
      setTimedOut(false);
      setTimeLeft(QUESTION_TIME_LIMIT);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      const result = saveHighScore(selectedCategoryId, score, playerName);
      setHighScores(result.store);
      setIsNewOverallRecord(result.isNewOverall);
      setIsNewCategoryRecord(result.isNewCategory);
      if (!isMuted && score >= 50) {
        playVictorySound();
      }
      setScreen('summary');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [questionIndex, questions.length, selectedCategoryId, score, playerName, isMuted]);

  const handlePlayAgain = useCallback(() => {
    startRound(selectedCategoryId, playerName || 'ผู้เล่น');
  }, [startRound, selectedCategoryId, playerName]);

  const handleGoHome = useCallback(() => {
    setScreen('welcome');
    setNameError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className="flex min-h-screen flex-col">
      {/* Compact single-row top header */}
      <header className="w-full border-b border-quiz-line/70 bg-white/75 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <button
            type="button"
            onClick={handleGoHome}
            className="text-left text-lg font-bold tracking-tight text-quiz-ink transition-opacity hover:opacity-80 whitespace-nowrap shrink-0 sm:text-xl"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            QuizQuest <span className="text-quiz-blue">ไทย</span>
          </button>

          <button
            type="button"
            onClick={toggleMute}
            aria-label={isMuted ? 'เปิดเสียงเอฟเฟกต์' : 'ปิดเสียงเอฟเฟกต์'}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-quiz-line bg-white px-3 py-1.5 text-sm font-medium text-quiz-muted transition-colors hover:border-quiz-blue/40 hover:text-quiz-blue whitespace-nowrap shrink-0"
          >
            {isMuted ? (
              <>
                <VolumeX className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">ปิดเสียง</span>
              </>
            ) : (
              <>
                <Volume2 className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">เปิดเสียง</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {screen === 'welcome' && (
          <WelcomeScreen
            playerName={playerName}
            onPlayerNameChange={(val) => {
              setPlayerName(val);
              if (nameError && val.trim()) setNameError('');
            }}
            selectedCategory={selectedCategoryId}
            onSelectCategory={setSelectedCategoryId}
            onStart={handleStartFromWelcome}
            highScores={highScores}
            nameError={nameError}
          />
        )}

        {screen === 'playing' && currentQuestion && (
          <QuizScreen
            playerName={playerName}
            category={selectedCategory}
            question={currentQuestion}
            questionIndex={questionIndex}
            score={score}
            timeLeft={timeLeft}
            selectedOption={selectedOption}
            timedOut={timedOut}
            onSelectOption={handleSelectOption}
            onNext={handleNext}
            onQuitToHome={handleGoHome}
          />
        )}

        {screen === 'summary' && (
          <SummaryScreen
            playerName={playerName}
            category={selectedCategory}
            score={score}
            records={records}
            highScores={highScores}
            isNewOverallRecord={isNewOverallRecord}
            isNewCategoryRecord={isNewCategoryRecord}
            onPlayAgain={handlePlayAgain}
            onGoHome={handleGoHome}
          />
        )}
      </main>

      {/* Quiet footer */}
      <footer className="py-5 text-center text-xs text-quiz-muted">
        เกมตอบคำถามเพื่อการเรียนรู้ · ทำงานได้ทั้งหมดในเบราว์เซอร์และบันทึกคะแนนด้วย localStorage
      </footer>
    </div>
  );
}
