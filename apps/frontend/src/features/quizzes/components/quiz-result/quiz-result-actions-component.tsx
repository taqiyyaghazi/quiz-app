import { Button } from "@/components/ui/button-component";
import { Award, FileText, History, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface QuizResultActionsProps {
  quizId: string;
  onBackToDashboard: () => void;
  onDownload: () => void;
  isDownloading: boolean;
}

export function QuizResultActions({
  quizId,
  onBackToDashboard,
  onDownload,
  isDownloading,
}: QuizResultActionsProps) {
  const navigate = useNavigate();

  return (
    <div className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-4">
      <Button
        onClick={() => navigate(`/quiz/${quizId}/attempt`)}
        variant="outline"
        className="w-full sm:w-auto px-6 py-5 rounded-xl border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs gap-2"
      >
        <History className="h-4 w-4 text-indigo-600" />
        View Attempt History
      </Button>
      <Button
        onClick={onDownload}
        disabled={isDownloading}
        variant="outline"
        className="w-full sm:w-auto px-6 py-5 rounded-xl border-indigo-100 bg-indigo-50/30 hover:bg-indigo-50 text-indigo-700 font-bold text-xs gap-2"
      >
        {isDownloading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <FileText className="h-4 w-4" />
        )}
        Download Detail PDF
      </Button>
      <Button
        onClick={onBackToDashboard}
        className="w-full sm:w-auto px-6 py-5 rounded-xl bg-slate-900 text-white hover:bg-slate-800 shadow-sm font-bold text-xs gap-2"
      >
        <Award className="h-4 w-4 text-amber-400" />
        Back to Dashboard
      </Button>
    </div>
  );
}
