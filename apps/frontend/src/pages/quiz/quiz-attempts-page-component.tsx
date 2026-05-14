import { Navbar } from "@/components/navbar-component";
import { Button } from "@/components/ui/button-component";
import {
  QuizAttemptsSkeleton,
  QuizStartModal,
  QuizAttemptsError,
  QuizAttemptsStats,
  QuizAttemptItem,
  QuizAttemptsEmpty,
  useQuizAttempts,
  useQuizDetail,
} from "@/features/quizzes";
import { useDocumentTitle } from "@/hooks/use-document-title";
import { ArrowLeft, History, Play, Sparkles } from "lucide-react";
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Breadcrumb } from "@/components/ui/breadcrumb-component";

export default function QuizAttemptsPage() {
  const { quizId } = useParams<{ quizId: string }>();
  const navigate = useNavigate();
  const [isStartModalOpen, setIsStartModalOpen] = useState(false);

  const {
    data: quizDetail,
    isLoading: isQuizLoading,
    isError: isQuizError,
    error: quizError,
  } = useQuizDetail(quizId || "");

  const {
    data: attempts,
    isLoading: isAttemptsLoading,
    isError: isAttemptsError,
    error: attemptsError,
    refetch: refetchAttempts,
  } = useQuizAttempts({ quizId: quizId || "" });

  useDocumentTitle(
    quizDetail ? `History: ${quizDetail.title}` : "Quiz Attempt History",
  );

  const isLoading = isQuizLoading || isAttemptsLoading;
  const isError = isQuizError || isAttemptsError;
  const error = quizError || attemptsError;

  if (isLoading) {
    return <QuizAttemptsSkeleton />;
  }

  if (isError || !quizDetail) {
    return <QuizAttemptsError error={error} onRetry={() => refetchAttempts()} />;
  }

  const {
    attempts: attemptsList = [],
    totalAttempts = 0,
    highestScore = 0,
    averageAccuracy = 0,
  } = attempts || {};

  const hasAttempts = totalAttempts > 0;
  const totalPointsPossible = attemptsList[0]?.totalPointsPossible ?? 0;

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col">
      <Navbar />
      <main className="flex-1 container mx-auto px-4 py-8 max-w-5xl">
        <Breadcrumb
          items={[{ label: quizDetail.title, active: true }]}
          className="mb-8"
        />

        <div className="mb-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
              <History className="h-3.5 w-3.5" />
              Attempt History
            </div>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
              {quizDetail.title}
            </h1>
            <p className="mt-1.5 text-slate-500 max-w-2xl leading-relaxed">
              {quizDetail.description}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button
              onClick={() => navigate("/dashboard")}
              variant="outline"
              className="gap-2 border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold px-5"
            >
              <ArrowLeft className="h-4 w-4" />
              Dashboard
            </Button>
            <Button
              onClick={() => setIsStartModalOpen(true)}
              className="gap-2 bg-slate-900 text-white hover:bg-slate-800 font-semibold px-6 shadow-sm shadow-slate-200"
            >
              <Play className="h-4 w-4 fill-current" />
              Take Quiz
            </Button>
          </div>
        </div>

        <QuizAttemptsStats
          totalAttempts={totalAttempts}
          highestScore={highestScore}
          averageAccuracy={averageAccuracy}
          totalPointsPossible={totalPointsPossible}
        />

        <div>
          <h2 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider mb-6 flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-indigo-500" />
            All Your Attempt Sessions
          </h2>

          {!hasAttempts ? (
            <QuizAttemptsEmpty onStartAttempt={() => setIsStartModalOpen(true)} />
          ) : (
            <div className="divide-y divide-slate-100">
              {attemptsList.map((attempt, index) => (
                <QuizAttemptItem
                  key={attempt.id}
                  attempt={attempt}
                  attemptNumber={totalAttempts - index}
                  totalPointsPossible={totalPointsPossible}
                  onReview={() =>
                    navigate(`/quiz/${quizId}/attempt/${attempt.id}`)
                  }
                />
              ))}
            </div>
          )}
        </div>
      </main>

      <QuizStartModal
        quiz={isStartModalOpen ? quizDetail : null}
        onClose={() => setIsStartModalOpen(false)}
        onConfirm={(quiz) => navigate(`/quiz/${quiz.id}`)}
      />
    </div>
  );
}
