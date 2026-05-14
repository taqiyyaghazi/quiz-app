import { cn } from "@/lib/utils";
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Star,
  XCircle,
} from "lucide-react";
import { Question, QuizAttemptAnswerResult } from "../../types/quizzes-types";

interface QuizResultReviewItemProps {
  question: Question;
  index: number;
  userAnswer?: QuizAttemptAnswerResult;
  isExpanded: boolean;
  onToggle: () => void;
}

export function QuizResultReviewItem({
  question,
  index,
  userAnswer,
  isExpanded,
  onToggle,
}: QuizResultReviewItemProps) {
  const isCorrect = userAnswer?.isCorrect;

  return (
    <div className="flex flex-col">
      <button
        onClick={onToggle}
        className="w-full px-6 py-5 flex items-center justify-between text-left hover:bg-slate-50/50 transition-colors"
      >
        <div className="flex items-start gap-4">
          <div
            className={cn(
              "h-8 w-8 rounded-lg flex items-center justify-center shrink-0 text-sm font-bold mt-0.5",
              isCorrect
                ? "bg-emerald-100 text-emerald-700"
                : "bg-red-100 text-red-700",
            )}
          >
            {index + 1}
          </div>
          <div>
            <h4 className="text-sm font-bold text-slate-900 leading-relaxed pr-8">
              {question.content}
            </h4>
            <div className="flex items-center gap-3 mt-2">
              <span
                className={cn(
                  "inline-flex items-center gap-1 text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full border",
                  isCorrect
                    ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                    : "bg-red-50 text-red-700 border-red-100",
                )}
              >
                {isCorrect ? (
                  <>
                    <CheckCircle2 className="h-2.5 w-2.5" />
                    Correct
                  </>
                ) : (
                  <>
                    <XCircle className="h-2.5 w-2.5" />
                    Incorrect
                  </>
                )}
              </span>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                <Star className="h-2.5 w-2.5" />
                {question.pointValue} Points
              </span>
            </div>
          </div>
        </div>
        {isExpanded ? (
          <ChevronUp className="h-5 w-5 text-slate-400 shrink-0" />
        ) : (
          <ChevronDown className="h-5 w-5 text-slate-400 shrink-0" />
        )}
      </button>

      {isExpanded && (
        <div className="px-6 pb-6 pt-2 ml-12">
          <div className="space-y-2.5">
            {question.options.map((option) => {
              const isSelected = userAnswer?.optionId === option.id;
              const isActualCorrect = userAnswer?.correctOptionId === option.id;

              return (
                <div
                  key={option.id}
                  className={cn(
                    "relative flex items-center gap-3 p-3.5 rounded-xl border transition-all text-sm font-medium",
                    isActualCorrect
                      ? "bg-emerald-50/50 border-emerald-200 text-emerald-800 ring-1 ring-emerald-200/50"
                      : isSelected && !isCorrect
                        ? "bg-red-50/50 border-red-200 text-red-800"
                        : "bg-slate-50/50 border-slate-100 text-slate-600",
                  )}
                >
                  <div
                    className={cn(
                      "h-5 w-5 rounded-full flex items-center justify-center shrink-0 border-2",
                      isActualCorrect
                        ? "bg-emerald-500 border-emerald-500 text-white"
                        : isSelected && !isCorrect
                          ? "bg-red-500 border-red-500 text-white"
                          : "bg-white border-slate-200",
                    )}
                  >
                    {isActualCorrect ? (
                      <Check className="h-3 w-3 stroke-[3]" />
                    ) : isSelected && !isCorrect ? (
                      <XCircle className="h-3 w-3" />
                    ) : null}
                  </div>
                  <span className="flex-1">{option.content}</span>
                  {isActualCorrect && (
                    <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-600 bg-emerald-100/50 px-2 py-0.5 rounded-md">
                      Correct Answer
                    </span>
                  )}
                  {isSelected && !isCorrect && (
                    <span className="text-[10px] font-bold uppercase tracking-widest text-red-600 bg-red-100/50 px-2 py-0.5 rounded-md">
                      Your Choice
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
