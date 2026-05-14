import { ArrowLeft, Sparkles } from "lucide-react";

interface QuizPlayHeaderProps {
  title: string;
  onExitClick: () => void;
  answeredCount: number;
  totalQuestions: number;
}

export function QuizPlayHeader({
  title,
  onExitClick,
  answeredCount,
  totalQuestions,
}: QuizPlayHeaderProps) {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-100 bg-white/80 backdrop-blur-md">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={onExitClick}
            className="group flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 hover:border-slate-300 hover:text-slate-800 transition-all"
          >
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
          </button>
          <div className="hidden sm:block">
            <h1 className="text-sm font-bold text-slate-900 truncate max-w-[200px] md:max-w-[400px]">
              {title}
            </h1>
            <p className="text-[10px] text-slate-400 font-medium">
              Safe Multi-Choice Assessment Workspace
            </p>
          </div>
        </div>


        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
            <Sparkles className="h-3.5 w-3.5 text-amber-500 animate-pulse" />
            <span>
              Progress:{" "}
              <strong className="text-slate-900">{answeredCount}</strong> /{" "}
              {totalQuestions}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
