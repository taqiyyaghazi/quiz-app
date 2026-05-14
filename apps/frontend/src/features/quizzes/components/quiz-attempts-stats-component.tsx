import { History, Trophy, Percent } from "lucide-react";

interface QuizAttemptsStatsProps {
  totalAttempts: number;
  highestScore: number;
  averageAccuracy: number;
  totalPointsPossible: number;
}

export function QuizAttemptsStats({
  totalAttempts,
  highestScore,
  averageAccuracy,
  totalPointsPossible,
}: QuizAttemptsStatsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
      <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-xl shadow-slate-100/50 flex items-center gap-5 transition-all duration-300 hover:shadow-2xl hover:shadow-slate-200/50">
        <div className="h-14 w-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 shadow-inner">
          <History className="h-7 w-7" />
        </div>
        <div>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Total Attempts
          </p>
          <h3 className="text-3xl font-black text-slate-900 mt-1 leading-none">
            {totalAttempts}
          </h3>
          <p className="text-xs text-slate-500 mt-1.5 font-medium">
            Completed quiz sessions
          </p>
        </div>
      </div>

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
  );
}
