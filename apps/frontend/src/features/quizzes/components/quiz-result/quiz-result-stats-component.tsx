import { CheckCircle2, Percent, Trophy } from "lucide-react";

interface QuizResultStatsProps {
  totalScore: number;
  totalPointsPossible: number;
  correctCount: number;
  totalQuestions: number;
  accuracy: number;
}

export function QuizResultStats({
  totalScore,
  totalPointsPossible,
  correctCount,
  totalQuestions,
  accuracy,
}: QuizResultStatsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
      <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm flex items-center gap-5">
        <div className="h-14 w-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
          <Trophy className="h-7 w-7" />
        </div>
        <div>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Total Score
          </p>
          <h3 className="text-2xl font-black text-slate-900 mt-1">
            {totalScore}
            <span className="text-sm font-semibold text-slate-400 ml-1">
              / {totalPointsPossible}
            </span>
          </h3>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm flex items-center gap-5">
        <div className="h-14 w-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
          <CheckCircle2 className="h-7 w-7" />
        </div>
        <div>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Correct Answers
          </p>
          <h3 className="text-2xl font-black text-slate-900 mt-1">
            {correctCount}
            <span className="text-sm font-semibold text-slate-400 ml-1">
              / {totalQuestions}
            </span>
          </h3>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm flex items-center gap-5">
        <div className="h-14 w-14 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
          <Percent className="h-7 w-7" />
        </div>
        <div>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Accuracy
          </p>
          <h3 className="text-2xl font-black text-slate-900 mt-1">
            {accuracy}%
          </h3>
        </div>
      </div>
    </div>
  );
}
