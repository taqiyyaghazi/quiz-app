import { Button } from "@/components/ui/button-component";
import { ArrowRight, BookOpen, Clock, History } from "lucide-react";
import { Quiz } from "../types/quizzes-types";
import { useNavigate } from "react-router-dom";

interface QuizCardProps {
  quiz: Quiz;
  onTakeQuiz?: (quiz: Quiz) => void;
}

export function QuizCard({ quiz, onTakeQuiz }: QuizCardProps) {
  const navigate = useNavigate();

  return (
    <div className="group relative flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-slate-300 hover:shadow-md">
      <div>
        {/* Card Header Tag & Icon */}
        <div className="flex items-center justify-between">
          <div className="inline-flex items-center gap-1 rounded-full bg-slate-50 px-2.5 py-0.5 text-xs font-medium text-slate-600">
            <BookOpen className="h-3 w-3" />
            Quiz
          </div>
          <div className="rounded-lg bg-slate-50 p-2 text-slate-500 transition-colors duration-300 group-hover:bg-slate-100 group-hover:text-slate-700">
            <BookOpen className="h-4 w-4" />
          </div>
        </div>

        {/* Title & Description */}
        <h3 className="mt-4 text-lg font-semibold text-slate-900 transition-colors">
          {quiz.title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-slate-500 line-clamp-3">
          {quiz.description}
        </p>
      </div>

      {/* Card Footer: Metadata and Action Button */}
      <div className="mt-6">
        <div className="mb-4 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-400">
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {quiz.duration} Mins
          </span>
          <span>{quiz.questionsCount} Questions</span>
        </div>

        <div className="flex items-center gap-2">
          <Button
            id={`btn-attempt-history-${quiz.id}`}
            onClick={() => navigate(`/quiz/${quiz.id}/attempt`)}
            variant="outline"
            size="icon"
            className="shrink-0 transition-all duration-300 hover:bg-slate-100 text-slate-500 hover:text-slate-900"
            title="Attempt History"
          >
            <History className="h-4 w-4" />
          </Button>
          <Button
            id={`btn-take-quiz-${quiz.id}`}
            onClick={() => onTakeQuiz?.(quiz)}
            variant="outline"
            className="w-full font-medium transition-all duration-300 hover:bg-slate-950 hover:text-white"
          >
            Take Quiz
            <ArrowRight className="ml-1 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </Button>
        </div>
      </div>
    </div>
  );
}
