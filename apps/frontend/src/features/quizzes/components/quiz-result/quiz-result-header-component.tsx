import { Button } from "@/components/ui/button-component";
import { Download, Loader2, Sparkles } from "lucide-react";

interface QuizResultHeaderProps {
  title: string;
  onDownload: () => void;
  isDownloading: boolean;
}

export function QuizResultHeader({
  title,
  onDownload,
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
      <p className="text-slate-500">
        Review your performance and detailed answers below.
      </p>
      <div className="mt-6 flex justify-center">
        <Button
          onClick={onDownload}
          disabled={isDownloading}
          className="gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 px-6 rounded-2xl shadow-lg shadow-indigo-100 transition-all hover:scale-[1.02] active:scale-[0.98]"
        >
          {isDownloading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Download className="h-4 w-4" />
          )}
          {isDownloading ? "Generating PDF..." : "Download PDF Report"}
        </Button>
      </div>
    </div>
  );
}
