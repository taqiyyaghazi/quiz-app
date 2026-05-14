import { AlertCircle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button-component";
import { useNavigate } from "react-router-dom";

interface QuizAttemptsErrorProps {
  error: unknown;
  onRetry: () => void;
}

export function QuizAttemptsError({ error, onRetry }: QuizAttemptsErrorProps) {
  const navigate = useNavigate();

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
            onClick={onRetry}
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
