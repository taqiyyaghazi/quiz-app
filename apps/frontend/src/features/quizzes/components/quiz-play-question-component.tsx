import {
  BookOpen,
  Award,
  ChevronLeft,
  ChevronRight,
  CheckCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button-component";
import { cn } from "@/lib/utils";
import { Question } from "../types/quizzes-types";

interface QuizPlayQuestionProps {
  currentQuestion: Question;
  currentQuestionIndex: number;
  totalQuestions: number;
  answers: Record<string, string>;
  onSelectOption: (optionId: string) => void;
  onPrevQuestion: () => void;
  onNextQuestion: (total: number) => void;
  onSubmitQuiz?: () => void;
  isSubmitting?: boolean;
}

export function QuizPlayQuestion({
  currentQuestion,
  currentQuestionIndex,
  totalQuestions,
  answers,
  onSelectOption,
  onPrevQuestion,
  onNextQuestion,
  onSubmitQuiz,
  isSubmitting = false,
}: QuizPlayQuestionProps) {
  const allQuestionsAnswered = Object.keys(answers).length === totalQuestions;

  return (
    <section className="lg:col-span-9 order-1 lg:order-2 flex flex-col gap-4">
      <div className="bg-white border border-slate-100/80 rounded-2xl shadow-sm overflow-hidden flex flex-col min-h-[450px]">
        {/* Header specs info */}
        <div className="bg-slate-50/50 px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-200/60 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-600">
              <BookOpen className="h-3 w-3" />
              {currentQuestion.category}
            </span>
            <span className="text-xs text-slate-400 font-medium">•</span>
            <span className="text-xs text-slate-500 font-semibold">
              Pertanyaan {currentQuestionIndex + 1} dari {totalQuestions}
            </span>
          </div>
          <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2 py-1 text-xs font-bold text-emerald-700 border border-emerald-100">
            <Award className="h-3.5 w-3.5 text-emerald-600" />
            {currentQuestion.pointValue} Poin
          </span>
        </div>

        {/* Question description body */}
        <div className="px-6 py-8 flex-1 flex flex-col justify-center">
          <h3 className="text-lg md:text-xl font-bold text-slate-900 leading-relaxed max-w-3xl">
            {currentQuestion.content}
          </h3>

          {/* Choices Candidate List */}
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
            {currentQuestion.options.map((opt, optionIdx) => {
              const letter = String.fromCharCode(65 + optionIdx); // A, B, C, D
              const isSelected = answers[currentQuestion.id] === opt.id;

              return (
                <button
                  key={opt.id}
                  onClick={() => onSelectOption(opt.id)}
                  className={cn(
                    "group flex items-start text-left gap-4 rounded-xl p-4 transition-all duration-200 cursor-pointer border active:scale-[0.99]",
                    isSelected
                      ? "bg-slate-900 text-white border-slate-900 shadow-lg shadow-slate-900/10 hover:bg-slate-850"
                      : "bg-slate-50 text-slate-700 border-slate-100 hover:bg-slate-100/70 hover:border-slate-200",
                  )}
                >
                  <span
                    className={cn(
                      "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold transition-all",
                      isSelected
                        ? "bg-white text-slate-900"
                        : "bg-slate-200 text-slate-600 group-hover:bg-slate-300",
                    )}
                  >
                    {letter}
                  </span>
                  <p className="text-sm font-semibold leading-relaxed mt-0.5">
                    {opt.content}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Navigation action bar footer */}
        <div className="bg-slate-50/20 px-6 py-5 border-t border-slate-100 flex items-center justify-between gap-4">
          <Button
            onClick={onPrevQuestion}
            disabled={currentQuestionIndex === 0}
            variant="outline"
            className="gap-1.5 border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs"
          >
            <ChevronLeft className="h-4 w-4" />
            Kembali
          </Button>

          {currentQuestionIndex < totalQuestions - 1 ? (
            <Button
              onClick={() => onNextQuestion(totalQuestions)}
              className="gap-1.5 bg-slate-900 text-white hover:bg-slate-800 font-bold text-xs active:scale-95"
            >
              Lanjut
              <ChevronRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button
              onClick={onSubmitQuiz}
              disabled={!allQuestionsAnswered || isSubmitting}
              className={cn(
                "gap-1.5 font-bold text-xs active:scale-95 transition-all duration-200",
                allQuestionsAnswered
                  ? "bg-gradient-to-r from-emerald-600 to-teal-600 text-white hover:from-emerald-700 hover:to-teal-700 shadow-md shadow-emerald-500/10 cursor-pointer"
                  : "bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed",
              )}
            >
              {isSubmitting ? (
                <>
                  <span className="h-3 w-3 animate-spin rounded-full border-2 border-slate-400 border-t-transparent mr-1" />
                  Mengirim...
                </>
              ) : (
                <>
                  Kirim Jawaban
                  <CheckCircle className="h-4 w-4" />
                </>
              )}
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}
