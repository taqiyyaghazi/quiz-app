import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  useQuizAttempt,
  QuizResultView,
  QuizAttemptSkeleton,
  QuizStartModal,
  QuizAttemptForbidden,
} from "@/features/quizzes";
import { useDocumentTitle } from "@/hooks/use-document-title";
import { Button } from "@/components/ui/button-component";
import { Navbar } from "@/components/navbar-component";
import { AlertCircle, RotateCcw } from "lucide-react";

export default function QuizAttemptPage() {
  const { quizId, attemptId } = useParams<{
    quizId: string;
    attemptId: string;
  }>();
  const navigate = useNavigate();
  const [isStartModalOpen, setIsStartModalOpen] = useState(false);

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
    isRefetching,
  } = useQuizAttempt({
    quizId: quizId || "",
    attemptId: attemptId || "",
  });

  useDocumentTitle(
    data ? `Quiz Result: ${data.quizDetail.title}` : "Quiz Evaluation Result",
  );

  if (isLoading) {
    return <QuizAttemptSkeleton />;
  }

  if (isError || !data) {
    const isForbidden = error?.code === "ACCESS_FORBIDDEN";

    if (isForbidden) {
      return (
        <div className="min-h-screen bg-slate-50/50 flex flex-col">
          <Navbar />
          <div className="flex-1">
            <QuizAttemptForbidden />
          </div>
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-slate-50/50 flex flex-col items-center justify-center p-4">
        <div className="flex flex-col items-center justify-center rounded-2xl border border-red-100 bg-white p-10 text-center shadow-xl max-w-md">
          <div className="rounded-full bg-red-50 p-4 text-red-600">
            <AlertCircle className="h-8 w-8" />
          </div>
          <h3 className="mt-4 text-lg font-bold text-slate-900">
            Failed to Load Quiz Result
          </h3>
          <p className="mt-2 text-sm text-slate-500 leading-relaxed">
            {error?.message ||
                error?.code ||
                "Failed to sync quiz result details from server. Please check your connection."}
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
              onClick={() => navigate(`/quiz/${quizId}/attempt`)}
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

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col">
      <Navbar />
      <div className="flex-1">
        <QuizResultView
          result={data.result}
          quizDetail={data.quizDetail}
          onBackToDashboard={() => navigate("/dashboard")}
          onRetake={() => setIsStartModalOpen(true)}
          onRefresh={refetch}
          isRefreshing={isRefetching}
        />
      </div>

      <QuizStartModal
        quiz={isStartModalOpen ? data.quizDetail : null}
        onClose={() => setIsStartModalOpen(false)}
        onConfirm={() => navigate(`/quiz/${quizId}`)}
      />
    </div>
  );
}
