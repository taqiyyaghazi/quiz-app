import { useEffect, useState, useRef, useCallback } from "react";
import { useNavigate, useBlocker } from "react-router-dom";
import { QuizDetail } from "../types/quizzes-types";
import { useQuizStore } from "../store/use-quiz-store";
import { Button } from "@/components/ui/button-component";
import { Modal } from "@/components/ui/modal-component";
import { AlertTriangle } from "lucide-react";

// Sub-components & hooks
import { QuizPlayHeader } from "./quiz-play-header-component";
import { QuizPlaySidebar } from "./quiz-play-sidebar-component";
import { QuizPlayQuestion } from "./quiz-play-question-component";
import { QuizPlayTimeout } from "./quiz-play-timeout-component";
import { useSubmitQuiz } from "../hooks/use-submit-quiz";

interface QuizPlayProps {
  quiz: QuizDetail;
}

export function QuizPlay({ quiz }: QuizPlayProps) {
  const navigate = useNavigate();
  const [showExitConfirm, setShowExitConfirm] = useState(false);

  // Extract store variables and actions
  const {
    answers,
    timeLeft,
    currentQuestionIndex,
    isCompleted,
    initQuiz,
    setAnswer,
    nextQuestion,
    prevQuestion,
    goToQuestion,
    tickTime,
    resetQuiz,
  } = useQuizStore();

  const totalQuestions = quiz.questions.length;
  const currentQuestion = quiz.questions[currentQuestionIndex];
  const answeredCount = Object.keys(answers).length;

  // Initialize quiz state on mount
  useEffect(() => {
    initQuiz(quiz.id, quiz.duration);
  }, [quiz.id, quiz.duration, initQuiz]);

  // Countdown timer effect
  useEffect(() => {
    if (isCompleted) return;

    const timer = setInterval(() => {
      tickTime();
    }, 1000);

    return () => clearInterval(timer);
  }, [isCompleted, tickTime]);

  const [hasSubmitted, setHasSubmitted] = useState(false);

  // Handle submit kuis mutation
  const { mutate, isPending: isSubmitting } = useSubmitQuiz({
    id: quiz.id,
    onSuccess: (data) => {
      isExitingRef.current = true;
      resetQuiz();
      navigate(`/quiz/${quiz.id}/attempt/${data.attemptId}`, { replace: true });
    },
    onError: () => {
      setHasSubmitted(false);
    },
  });

  const handleSubmitQuiz = useCallback(() => {
    if (hasSubmitted) return;
    setHasSubmitted(true);
    const formattedAnswers = Object.entries(answers).map(
      ([questionId, optionId]) => ({
        questionId,
        optionId,
      }),
    );
    mutate({ answers: formattedAnswers });
  }, [answers, mutate, hasSubmitted]);

  // Auto-submit if time runs out and all questions are answered
  useEffect(() => {
    if (isCompleted && !hasSubmitted && answeredCount === totalQuestions) {
      handleSubmitQuiz();
    }
  }, [
    isCompleted,
    hasSubmitted,
    answeredCount,
    totalQuestions,
    handleSubmitQuiz,
  ]);

  // Handle choice selection
  const handleSelectOption = (optionId: string) => {
    if (isCompleted || !currentQuestion) return;
    setAnswer(currentQuestion.id, optionId);
  };

  // Format time (MM:SS)
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // Alert/Pulse conditions for Low Time (less than 1 minute)
  const isLowTime = timeLeft > 0 && timeLeft <= 60;

  // Intentional exit flag to bypass blocker
  const isExitingRef = useRef(false);

  // React Router blocker for handling browser back/forward and internal navigation
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      !isCompleted &&
      !isExitingRef.current &&
      currentLocation.pathname !== nextLocation.pathname,
  );

  // Exit Quiz safely confirmation
  const handleExitQuiz = () => {
    setShowExitConfirm(true);
  };

  const handleCancelExit = () => {
    if (blocker.state === "blocked") {
      blocker.reset();
    }
    setShowExitConfirm(false);
  };

  const handleConfirmExit = () => {
    isExitingRef.current = true;
    resetQuiz();
    if (blocker.state === "blocked") {
      blocker.proceed();
    } else {
      setShowExitConfirm(false);
      navigate("/dashboard");
    }
  };

  const handleBackToDashboard = () => {
    isExitingRef.current = true;
    resetQuiz();
    navigate("/dashboard");
  };

  if (!currentQuestion) return null;

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col relative overflow-x-hidden">
      {/* Header Panel */}
      <QuizPlayHeader
        title={quiz.title}
        onExitClick={handleExitQuiz}
        answeredCount={answeredCount}
        totalQuestions={totalQuestions}
        timeLeft={timeLeft}
        isLowTime={isLowTime}
        formatTime={formatTime}
      />

      {/* Main Workspace Body */}
      <main className="flex-1 container mx-auto px-4 py-6 md:py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Navigation Grid (Sidebar) */}
        <QuizPlaySidebar
          questions={quiz.questions}
          currentQuestionIndex={currentQuestionIndex}
          answers={answers}
          goToQuestion={goToQuestion}
          answeredCount={answeredCount}
          totalQuestions={totalQuestions}
          onSubmitQuiz={handleSubmitQuiz}
          isSubmitting={isSubmitting}
        />

        {/* Question Display Card (Main Area) */}
        <QuizPlayQuestion
          currentQuestion={currentQuestion}
          currentQuestionIndex={currentQuestionIndex}
          totalQuestions={totalQuestions}
          answers={answers}
          onSelectOption={handleSelectOption}
          onPrevQuestion={prevQuestion}
          onNextQuestion={nextQuestion}
          onSubmitQuiz={handleSubmitQuiz}
          isSubmitting={isSubmitting}
        />
      </main>

      {/* Timeout Blocker Overlay Portal Modal */}
      <QuizPlayTimeout
        isCompleted={isCompleted}
        totalQuestions={totalQuestions}
        answeredCount={answeredCount}
        onGoToDashboard={handleBackToDashboard}
      />

      {/* Exit Confirmation Modal */}
      <Modal
        isOpen={blocker.state === "blocked" || showExitConfirm}
        onClose={handleCancelExit}
        size="sm"
        showCloseButton={false}
      >
        <div className="p-6 text-center">
          <div className="mx-auto rounded-full bg-amber-50 p-3.5 text-amber-500 w-12 h-12 flex items-center justify-center mb-4">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-900">
            Konfirmasi Keluar
          </h3>
          <p className="mt-2.5 text-xs leading-relaxed text-slate-500">
            Apakah Anda yakin ingin keluar dari kuis ini? Semua progres
            pengerjaan Anda pada sesi ini akan hilang.
          </p>

          <div className="mt-6 flex gap-3">
            <Button
              onClick={handleCancelExit}
              variant="outline"
              className="flex-1 font-semibold text-xs border-slate-200 hover:bg-slate-50 text-slate-700"
            >
              Batal
            </Button>
            <Button
              onClick={handleConfirmExit}
              className="flex-1 font-semibold text-xs bg-red-600 text-white hover:bg-red-700 hover:border-red-700 active:scale-[0.98] transition-all"
            >
              Keluar Kuis
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
