import { useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuizDetail } from "@/features/quizzes";
import { QuizPlay } from "@/features/quizzes/components/quiz-play-component";
import { LoadingScreen } from "@/components/loading-screen-component";
import { useDocumentTitle } from "@/hooks/use-document-title";
import { useQuizStore } from "@/features/quizzes/store/use-quiz-store";
import { Button } from "@/components/ui/button-component";
import { AlertCircle, RotateCcw } from "lucide-react";

export default function QuizDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    data: quiz,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuizDetail(id || "");
  const { isCompleted } = useQuizStore();

  useDocumentTitle(quiz ? `Playing: ${quiz.title}` : "Quiz Assessment");

  // Prevent accidental page reloads or navigations during an active quiz session
  useEffect(() => {
    if (!quiz || isCompleted) return;

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue =
        "Apakah Anda yakin ingin meninggalkan kuis? Progres pengerjaan kuis Anda akan hilang.";
      return e.returnValue;
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [quiz, isCompleted]);

  if (isLoading) {
    return (
      <LoadingScreen message="Memuat materi kuis dan menyiapkan lembar jawaban..." />
    );
  }

  if (isError || !quiz) {
    return (
      <div className="min-h-screen bg-slate-50/50 flex flex-col items-center justify-center p-4">
        <div className="flex flex-col items-center justify-center rounded-2xl border border-red-100 bg-white p-10 text-center shadow-xl max-w-md">
          <div className="rounded-full bg-red-50 p-4 text-red-600">
            <AlertCircle className="h-8 w-8" />
          </div>
          <h3 className="mt-4 text-lg font-bold text-slate-900">
            Gagal Memuat Kuis
          </h3>
          <p className="mt-2 text-sm text-slate-500 leading-relaxed">
            {error instanceof Error
              ? error.message
              : "Gagal menyinkronkan data kuis dari server. Pastikan koneksi Anda aktif."}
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
              onClick={() => refetch()}
              className="flex-1 gap-2 bg-slate-900 text-white hover:bg-slate-800 font-semibold"
            >
              <RotateCcw className="h-4 w-4" />
              Coba Lagi
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return <QuizPlay quiz={quiz} />;
}
