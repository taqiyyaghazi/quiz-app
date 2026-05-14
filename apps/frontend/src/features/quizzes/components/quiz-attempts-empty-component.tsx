import { Inbox, Play } from "lucide-react";
import { Button } from "@/components/ui/button-component";

interface QuizAttemptsEmptyProps {
  onStartAttempt: () => void;
}

export function QuizAttemptsEmpty({ onStartAttempt }: QuizAttemptsEmptyProps) {
  return (
    <div className="bg-white rounded-3xl border border-slate-100 p-12 text-center shadow-xl shadow-slate-100/30 max-w-lg mx-auto mt-6">
      <div className="mx-auto h-16 w-16 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400 mb-4 border border-slate-100">
        <Inbox className="h-8 w-8" />
      </div>
      <div className="text-2xl font-bold text-slate-900">No History Yet</div>
      <p className="text-sm text-slate-400 mt-2 leading-relaxed max-w-sm mx-auto">
        You haven&apos;t taken this quiz yet. Start your first attempt now to
        test your knowledge!
      </p>
      <Button
        onClick={onStartAttempt}
        className="mt-6 gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-5 px-6 rounded-2xl"
      >
        <Play className="h-4 w-4 fill-current" />
        Start First Attempt
      </Button>
    </div>
  );
}
