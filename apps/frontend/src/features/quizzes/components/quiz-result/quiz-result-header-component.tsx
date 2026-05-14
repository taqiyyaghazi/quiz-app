import { Button } from "@/components/ui/button-component";
import { Download, Loader2, RotateCcw, Sparkles, Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface QuizResultHeaderProps {
  title: string;
  performanceCategory: string;
  onDownload: () => void;
  onRetake: () => void;
  isDownloading: boolean;
}

export function QuizResultHeader({
  title,
  performanceCategory,
  onDownload,
  onRetake,
  isDownloading,
}: QuizResultHeaderProps) {
  return (
    <div className="text-center mb-10">
      <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 mb-4">
        <Sparkles className="h-3.5 w-3.5" />
        Quiz Result Analysis
      </div>
      <h1 className="text-3xl font-bold tracking-tight text-slate-900 mb-2">
        {title}
      </h1>
      <div className="flex justify-center mb-6">
        <div
          className={cn(
            "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold uppercase border shadow-sm",
            performanceCategory === "Advanced"
              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
              : performanceCategory === "Intermediate"
                ? "bg-amber-50 text-amber-700 border-amber-200"
                : "bg-slate-50 text-slate-500 border-slate-200",
          )}
        >
          <Star className="h-3 w-3 fill-current" />
          {performanceCategory} Level
        </div>
      </div>
      <p className="text-slate-500">
        Review your performance and detailed answers below.
      </p>
      <div className="mt-8 flex flex-col sm:flex-row justify-center items-center gap-4">
        <Button
          onClick={onRetake}
          className="w-full sm:w-auto gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 px-8 rounded-2xl shadow-lg shadow-emerald-100 transition-all hover:scale-[1.02] active:scale-[0.98]"
        >
          <RotateCcw className="h-4 w-4" />
          Retake Quiz
        </Button>
        <Button
          onClick={onDownload}
          disabled={isDownloading}
          variant="outline"
          className="w-full sm:w-auto gap-2 border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold py-2.5 px-6 rounded-2xl shadow-sm transition-all hover:scale-[1.02] active:scale-[0.98]"
        >
          {isDownloading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Download className="h-4 w-4 text-indigo-600" />
          )}
          {isDownloading ? "Generating..." : "Download Report"}
        </Button>
      </div>
    </div>
  );
}
