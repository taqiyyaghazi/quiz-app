import { Calendar, Star, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button-component";
import { QuizAttempt } from "../types/quizzes-types";

interface QuizAttemptItemProps {
  attempt: QuizAttempt;
  attemptNumber: number;
  totalPointsPossible: number;
  onReview: () => void;
}

export function QuizAttemptItem({
  attempt,
  attemptNumber,
  totalPointsPossible,
  onReview,
}: QuizAttemptItemProps) {
  const isExcellent = attempt.accuracy >= 80;
  const isPass = attempt.accuracy >= 50;

  return (
    <div className="group bg-white rounded-2xl border border-slate-150/60 p-5 md:p-6 shadow-sm hover:shadow-xl hover:border-indigo-100 transition-all duration-300 flex flex-col md:flex-row md:items-center justify-between gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 md:gap-6">
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-xl bg-slate-900 text-white flex items-center justify-center text-sm font-black shrink-0 shadow-md">
            #{attemptNumber}
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className="font-bold text-slate-800 text-sm md:text-base">
                Attempt #{attemptNumber}
              </h4>
              <span
                className={`inline-flex items-center gap-1 text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full border ${
                  attempt.performanceCategory === "Advanced"
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : attempt.performanceCategory === "Intermediate"
                      ? "bg-amber-50 text-amber-700 border-amber-200"
                      : "bg-slate-100 text-slate-500 border-slate-200"
                }`}
              >
                <Star className="h-2.5 w-2.5" />
                {attempt.performanceCategory}
              </span>
            </div>
            <span className="flex items-center gap-1.5 text-xs text-slate-400 font-semibold mt-1">
              <Calendar className="h-3.5 w-3.5" />
              {new Date(attempt.completedAt).toLocaleString("en-US", {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 md:gap-12 shrink-0">
        <div>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            Score Obtained
          </span>
          <span className="text-xl font-black text-slate-800 mt-1 block">
            {attempt.totalScore}{" "}
            <span className="text-xs font-semibold text-slate-400">
              / {totalPointsPossible}
            </span>
          </span>
        </div>

        <div>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            Correct Answers
          </span>
          <span className="text-xl font-black text-slate-800 mt-1 block">
            {attempt.correctAnswersCount}{" "}
            <span className="text-xs font-semibold text-slate-400">
              / {attempt.totalQuestionsCount}
            </span>
          </span>
        </div>

        <div className="col-span-2 sm:col-span-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            Accuracy
          </span>
          <span
            className={`inline-flex items-center gap-1 text-sm font-extrabold uppercase mt-1 px-2.5 py-0.5 rounded-full border ${
              isExcellent
                ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                : isPass
                  ? "bg-amber-50 text-amber-700 border-amber-100"
                  : "bg-red-50 text-red-700 border-red-100"
            }`}
          >
            {attempt.accuracy}%
          </span>
        </div>
      </div>

      <Button
        onClick={onReview}
        className="w-full md:w-auto gap-2 border border-slate-150/70 hover:border-indigo-200 bg-slate-50 text-slate-700 hover:bg-indigo-50/50 hover:text-indigo-600 transition-all font-bold text-xs py-5 px-5 rounded-xl group-hover:scale-[1.03]"
      >
        Review Results
        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
      </Button>
    </div>
  );
}
