import { Button } from "@/components/ui/button-component";
import { Quiz } from "../types/quizzes-types";
import { BookOpen, ArrowRight, Clock, Sparkles } from "lucide-react";

interface QuizCardProps {
  quiz: Quiz;
  onTakeQuiz?: (quiz: Quiz) => void;
}

const THEME = {
  gradient:
    "from-indigo-500/10 to-purple-500/5 hover:border-indigo-500/30 dark:hover:border-indigo-500/50",
  iconBg:
    "bg-indigo-50 text-indigo-600 dark:bg-indigo-950/50 dark:text-indigo-400",
  buttonColor:
    "bg-indigo-600 hover:bg-indigo-500 text-white dark:bg-indigo-600 dark:hover:bg-indigo-500",
  glow: "hover:shadow-indigo-500/10",
  tag: "Programming",
  tagBg:
    "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300",
  icon: BookOpen,
};

export function QuizCard({ quiz, onTakeQuiz }: QuizCardProps) {
  const Icon = THEME.icon;

  return (
    <div
      className={`group relative flex flex-col justify-between rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-slate-800 dark:bg-slate-900 ${THEME.gradient} ${THEME.glow}`}
    >
      <div>
        {/* Card Header Tag & Icon */}
        <div className="flex items-center justify-between">
          <div
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${THEME.tagBg}`}
          >
            <Sparkles className="h-3 w-3 animate-pulse" />
            {THEME.tag}
          </div>
          <div
            className={`rounded-xl p-2 transition-transform duration-300 group-hover:scale-110 ${THEME.iconBg}`}
          >
            <Icon className="h-5 w-5" />
          </div>
        </div>

        {/* Title & Description */}
        <h3 className="mt-4 text-xl font-bold text-slate-900 transition-colors group-hover:text-slate-950 dark:text-slate-100 dark:group-hover:text-white">
          {quiz.title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400 line-clamp-3">
          {quiz.description}
        </p>
      </div>

      {/* Card Footer: Metadata and Action Button */}
      <div className="mt-6">
        <div className="mb-4 flex items-center justify-between border-t border-slate-50 pt-4 text-xs text-slate-400 dark:border-slate-800/60 dark:text-slate-500">
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {quiz.duration} Mins
          </span>
          <span>10 Questions</span>
        </div>

        <Button
          onClick={() => onTakeQuiz?.(quiz)}
          className={`w-full font-semibold transition-all duration-300 group-hover:scale-[1.01] ${THEME.buttonColor}`}
        >
          Take Quiz
          <ArrowRight className="ml-1 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
        </Button>
      </div>
    </div>
  );
}
