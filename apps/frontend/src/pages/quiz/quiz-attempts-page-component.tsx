import { useParams, useNavigate } from "react-router-dom";
import { useQuizDetail, useQuizAttempts } from "@/features/quizzes";
import { LoadingScreen } from "@/components/loading-screen-component";
import { useDocumentTitle } from "@/hooks/use-document-title";
import { Button } from "@/components/ui/button-component";
import { Navbar } from "@/components/navbar-component";
import {
  AlertCircle,
  RotateCcw,
  ArrowLeft,
  Calendar,
  Trophy,
  Percent,
  History,
  ArrowRight,
  Sparkles,
  Inbox,
  Play,
  Star,
} from "lucide-react";

export default function QuizAttemptsPage() {
  const { quizId } = useParams<{ quizId: string }>();
  const navigate = useNavigate();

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

  // Dynamically set document title
  useDocumentTitle(
    quizDetail ? `History: ${quizDetail.title}` : "Quiz Attempt History",
  );

  const isLoading = isQuizLoading || isAttemptsLoading;
  const isError = isQuizError || isAttemptsError;
  const error = quizError || attemptsError;

  if (isLoading) {
    return <LoadingScreen message="Loading your quiz attempt history..." />;
  }

  if (isError || !quizDetail) {
    return (
      <div className="min-h-screen bg-slate-50/50 flex flex-col items-center justify-center p-4">
        <div className="flex flex-col items-center justify-center rounded-2xl border border-red-100 bg-white p-10 text-center shadow-xl max-w-md">
          <div className="rounded-full bg-red-50 p-4 text-red-600">
            <AlertCircle className="h-8 w-8" />
          </div>
          <h3 className="mt-4 text-lg font-bold text-slate-900">
            Failed to Load History
          </h3>
          <p className="mt-2 text-sm text-slate-500 leading-relaxed">
            {error instanceof Error
              ? error.message
              : "Failed to sync history data from server. Please check your connection."}
          </p>
          <div className="mt-6 flex gap-3 w-full">
            <Button
              onClick={() => navigate("/dashboard")}
              variant="outline"
              className="flex-1 border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold"
            >
              Dashboard
            </Button>
            <Button
              onClick={() => {
                refetchAttempts();
              }}
              className="flex-1 gap-2 bg-slate-900 text-white hover:bg-slate-800 font-semibold"
            >
              <RotateCcw className="h-4 w-4" />
              Try Again
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Calculate stats
  const totalAttemptsCount = attempts?.length ?? 0;
  const totalPointsPossible = quizDetail.questions.reduce(
    (acc, q) => acc + q.pointValue,
    0,
  );

  const highestScore =
    attempts && attempts.length > 0
      ? Math.max(...attempts.map((a) => a.totalScore))
      : 0;

  const averageAccuracy =
    attempts && attempts.length > 0
      ? Math.round(
          attempts.reduce(
            (sum, a) =>
              sum +
              (a.totalQuestionsCount > 0
                ? (a.correctAnswersCount / a.totalQuestionsCount) * 100
                : 0),
            0,
          ) / attempts.length,
        )
      : 0;

  // Sort attempts from newest to oldest for display
  const sortedAttempts = attempts
    ? [...attempts].sort(
        (a, b) =>
          new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime(),
      )
    : [];

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col">
      <Navbar />
      {/* Header Section */}
      <main className="flex-1 container mx-auto px-4 py-8 max-w-5xl">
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
              onClick={() => navigate(`/quiz/${quizDetail.id}`)}
              className="gap-2 bg-slate-900 text-white hover:bg-slate-800 font-semibold px-6 shadow-sm shadow-slate-200"
            >
              <Play className="h-4 w-4 fill-current" />
              Take Quiz
            </Button>
          </div>
        </div>

        {/* Statistics Panels */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          {/* Card 1: Total Attempts */}
          <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-xl shadow-slate-100/50 flex items-center gap-5 transition-all duration-300 hover:shadow-2xl hover:shadow-slate-200/50">
            <div className="h-14 w-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 shadow-inner">
              <History className="h-7 w-7" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Total Attempts
              </p>
              <h3 className="text-3xl font-black text-slate-900 mt-1 leading-none">
                {totalAttemptsCount}
              </h3>
              <p className="text-xs text-slate-500 mt-1.5 font-medium">
                Completed quiz sessions
              </p>
            </div>
          </div>

          {/* Card 2: Highest Score */}
          <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-xl shadow-slate-100/50 flex items-center gap-5 transition-all duration-300 hover:shadow-2xl hover:shadow-slate-200/50">
            <div className="h-14 w-14 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0 shadow-inner">
              <Trophy className="h-7 w-7" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Your Best Score
              </p>
              <h3 className="text-3xl font-black text-slate-900 mt-1 leading-none flex items-baseline gap-1">
                {highestScore}
                <span className="text-xs font-semibold text-slate-400">
                  / {totalPointsPossible} Points
                </span>
              </h3>
              <p className="text-xs text-slate-500 mt-1.5 font-medium">
                Your highest achievement value
              </p>
            </div>
          </div>

          {/* Card 3: Average Accuracy */}
          <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-xl shadow-slate-100/50 flex items-center gap-5 transition-all duration-300 hover:shadow-2xl hover:shadow-slate-200/50">
            <div className="h-14 w-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 shadow-inner">
              <Percent className="h-7 w-7" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Average Accuracy
              </p>
              <h3 className="text-3xl font-black text-slate-900 mt-1 leading-none">
                {averageAccuracy}%
              </h3>
              <p className="text-xs text-slate-500 mt-1.5 font-medium">
                Average percentage of correct answers
              </p>
            </div>
          </div>
        </div>

        {/* Detailed Attempts Section */}
        <div>
          <h2 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider mb-6 flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-indigo-500" />
            All Your Attempt Sessions
          </h2>

          {sortedAttempts.length === 0 ? (
            <div className="bg-white rounded-3xl border border-slate-100 p-12 text-center shadow-xl shadow-slate-100/30 max-w-lg mx-auto mt-6">
              <div className="mx-auto h-16 w-16 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400 mb-4 border border-slate-100">
                <Inbox className="h-8 w-8" />
              </div>
              <h3 className="text-lg font-bold text-slate-800">
                No History Yet
              </h3>
              <p className="text-sm text-slate-400 mt-2 leading-relaxed max-w-sm mx-auto">
                You haven&apos;t taken this quiz yet. Start your first attempt now to
                test your knowledge!
              </p>
              <Button
                onClick={() => navigate(`/quiz/${quizDetail.id}`)}
                className="mt-6 gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-5 px-6 rounded-2xl"
              >
                <Play className="h-4 w-4 fill-current" />
                Start First Attempt
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {sortedAttempts.map((attempt, index) => {
                // Since attempts are sorted newest to oldest, the original attempt order number (oldest is #1)
                // is attempts.length - index
                const attemptNumber = totalAttemptsCount - index;

                const accuracyVal =
                  attempt.totalQuestionsCount > 0
                    ? Math.round(
                        (attempt.correctAnswersCount /
                          attempt.totalQuestionsCount) *
                          100,
                      )
                    : 0;

                // Color schemes based on score performance
                const isExcellent = accuracyVal >= 80;
                const isPass = accuracyVal >= 50;

                return (
                  <div
                    key={attempt.id}
                    className="group bg-white rounded-2xl border border-slate-150/60 p-5 md:p-6 shadow-sm hover:shadow-xl hover:border-indigo-100 transition-all duration-300 flex flex-col md:flex-row md:items-center justify-between gap-6"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center gap-4 md:gap-6">
                      {/* Left Badge: Attempt Number */}
                      <div className="flex items-center gap-3">
                        <div className="h-11 w-11 rounded-xl bg-slate-900 text-white flex items-center justify-center text-sm font-black shrink-0 shadow-md">
                          #{attemptNumber}
                        </div>
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="font-bold text-slate-800 text-sm md:text-base">
                              Attempt #{attemptNumber}
                            </h4>
                            <span
                              className={`inline-flex items-center gap-1 text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full border ${
                                attempt.performanceCategory === "Advanced"
                                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                  : attempt.performanceCategory ===
                                      "Intermediate"
                                    ? "bg-amber-50 text-amber-700 border-amber-200"
                                    : "bg-slate-100 text-slate-500 border-slate-200"
                              }`}
                            >
                              <Star className="h-2.5 w-2.5" />
                              {attempt.performanceCategory}
                            </span>
                          </div>
                          <span className="flex items-center gap-1.5 text-xs text-slate-400 font-semibold mt-1">
                            <Calendar className="h-3.5 w-3.5" />
                            {new Date(attempt.completedAt).toLocaleString(
                              "en-US",
                              {
                                dateStyle: "medium",
                                timeStyle: "short",
                              },
                            )}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Progress indicators */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 md:gap-12 shrink-0">
                      {/* Score display */}
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                          Score Obtained
                        </span>
                        <span className="text-xl font-black text-slate-800 mt-1 block">
                          {attempt.totalScore}{" "}
                          <span className="text-xs font-semibold text-slate-400">
                            / {totalPointsPossible}
                          </span>
                        </span>
                      </div>

                      {/* Correct Answers ratio */}
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                          Correct Answers
                        </span>
                        <span className="text-xl font-black text-slate-800 mt-1 block">
                          {attempt.correctAnswersCount}{" "}
                          <span className="text-xs font-semibold text-slate-400">
                            / {attempt.totalQuestionsCount}
                          </span>
                        </span>
                      </div>

                      {/* Accuracy percent */}
                      <div className="col-span-2 sm:col-span-1">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                          Accuracy
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 text-sm font-extrabold uppercase mt-1 px-2.5 py-0.5 rounded-full border ${
                            isExcellent
                              ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                              : isPass
                                ? "bg-amber-50 text-amber-700 border-amber-100"
                                : "bg-red-50 text-red-700 border-red-100"
                          }`}
                        >
                          {accuracyVal}%
                        </span>
                      </div>
                    </div>

                    {/* Action CTA Button */}
                    <Button
                      onClick={() =>
                        navigate(`/quiz/${quizId}/attempt/${attempt.id}`)
                      }
                      className="w-full md:w-auto gap-2 border border-slate-150/70 hover:border-indigo-200 bg-slate-50 text-slate-700 hover:bg-indigo-50/50 hover:text-indigo-600 transition-all font-bold text-xs py-5 px-5 rounded-xl group-hover:scale-[1.03]"
                    >
                      Review Results
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
