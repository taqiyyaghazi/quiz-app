import { useQuizzes } from "../hooks/use-quizzes";
import { QuizCard } from "./quiz-card-component";
import { QuizListSkeleton } from "./quiz-list-skeleton-component";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button-component";
import { Quiz } from "../types/quizzes-types";
import { AlertCircle, Inbox, RotateCcw } from "lucide-react";

export function QuizList() {
  const { data: quizzes, isLoading, isError, error, refetch } = useQuizzes();
  const { toast } = useToast();

  const handleTakeQuiz = (quiz: Quiz) => {
    toast({
      title: "🚀 Starting Quiz!",
      description: `Preparing your exam for "${quiz.title}". Get ready to showcase your expertise!`,
    });
  };

  if (isLoading) {
    return <QuizListSkeleton />;
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-red-100 bg-red-50/20 p-10 text-center dark:border-red-950/30 dark:bg-red-950/10">
        <div className="rounded-full bg-red-50 p-4 text-red-600 dark:bg-red-950/50 dark:text-red-400">
          <AlertCircle className="h-8 w-8" />
        </div>
        <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-slate-100">
          Failed to load quizzes
        </h3>
        <p className="mt-2 max-w-sm text-sm text-slate-500 dark:text-slate-400">
          {error instanceof Error
            ? error.message
            : "An unexpected network or server error occurred. Please try again."}
        </p>
        <Button
          onClick={() => refetch()}
          variant="outline"
          className="mt-6 gap-2 border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800"
        >
          <RotateCcw className="h-4 w-4" />
          Try Again
        </Button>
      </div>
    );
  }

  if (!quizzes || quizzes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/30 p-12 text-center dark:border-slate-800 dark:bg-slate-900/10">
        <div className="rounded-full bg-slate-100 p-4 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
          <Inbox className="h-8 w-8" />
        </div>
        <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-slate-100">
          No quizzes available
        </h3>
        <p className="mt-2 max-w-sm text-sm text-slate-500 dark:text-slate-400">
          We could not find any quizzes at the moment. Please check back later
          or refresh the list.
        </p>
        <Button
          onClick={() => refetch()}
          variant="outline"
          className="mt-6 gap-2 border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800"
        >
          <RotateCcw className="h-4 w-4" />
          Refresh
        </Button>
      </div>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {quizzes.map((quiz) => (
        <QuizCard key={quiz.id} quiz={quiz} onTakeQuiz={handleTakeQuiz} />
      ))}
    </div>
  );
}
