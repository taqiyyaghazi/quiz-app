import { useEffect, useState, useRef, useCallback } from "react";
import { useNavigate, useBlocker } from "react-router-dom";
import { QuizDetail } from "../types/quizzes-types";
import { useQuizStore } from "../store/use-quiz-store";
import { QuizPlayExitModal } from "./quiz-play-exit-modal-component";

import { QuizPlayHeader } from "./quiz-play-header-component";
import { QuizPlaySidebar } from "./quiz-play-sidebar-component";
import { QuizPlayQuestion } from "./quiz-play-question-component";
import { useSubmitQuiz } from "../hooks/use-submit-quiz";

interface QuizPlayProps {
  quiz: QuizDetail;
}

export function QuizPlay({ quiz }: QuizPlayProps) {
  const navigate = useNavigate();
  const [showExitConfirm, setShowExitConfirm] = useState(false);

  const {
    answers,
    currentQuestionIndex,
    isCompleted,
    initQuiz,
    setAnswer,
    nextQuestion,
    prevQuestion,
    goToQuestion,
    resetQuiz,
  } = useQuizStore();

  const totalQuestions = quiz.questions.length;
  const currentQuestion = quiz.questions[currentQuestionIndex];
  const answeredCount = Object.keys(answers).length;

  useEffect(() => {
    initQuiz(quiz.id);
  }, [quiz.id, initQuiz]);

  const [hasSubmitted, setHasSubmitted] = useState(false);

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

  const handleSelectOption = (optionId: string) => {
    if (isCompleted || !currentQuestion) return;
    setAnswer(currentQuestion.id, optionId);
  };

  const isExitingRef = useRef(false);

  const handleExitQuiz = () => {
    setShowExitConfirm(true);
  };

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      !isCompleted &&
      !isExitingRef.current &&
      currentLocation.pathname !== nextLocation.pathname,
  );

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

  if (!currentQuestion) return null;

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col relative overflow-x-hidden">
      <QuizPlayHeader
        title={quiz.title}
        onExitClick={handleExitQuiz}
        answeredCount={answeredCount}
        totalQuestions={totalQuestions}
      />

      <main className="flex-1 container mx-auto px-4 py-6 md:py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <QuizPlaySidebar
          questions={quiz.questions}
          currentQuestionIndex={currentQuestionIndex}
          answers={answers}
          goToQuestion={goToQuestion}
          answeredCount={answeredCount}
          totalQuestions={totalQuestions}
        />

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

      <QuizPlayExitModal
        isOpen={blocker.state === "blocked" || showExitConfirm}
        onClose={handleCancelExit}
        onConfirm={handleConfirmExit}
      />
    </div>
  );
}
