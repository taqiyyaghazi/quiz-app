import { cn } from "@/lib/utils";

interface QuestionSummary {
  id: string;
}

interface QuizPlaySidebarProps {
  questions: QuestionSummary[];
  currentQuestionIndex: number;
  answers: Record<string, string>;
  goToQuestion: (index: number) => void;
  answeredCount: number;
  totalQuestions: number;
  onSubmitQuiz?: () => void;
  isSubmitting?: boolean;
}

export function QuizPlaySidebar({
  questions,
  currentQuestionIndex,
  answers,
  goToQuestion,
  answeredCount,
  totalQuestions,
  onSubmitQuiz,
  isSubmitting = false,
}: QuizPlaySidebarProps) {
  return (
    <aside className="lg:col-span-3 order-2 lg:order-1 bg-white border border-slate-100/80 rounded-2xl p-5 shadow-sm">
      <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">
        Navigasi Soal
      </h2>
      <div className="grid grid-cols-5 gap-2.5">
        {questions.map((q, idx) => {
          const isActive = idx === currentQuestionIndex;
          const isAnswered = !!answers[q.id];

          return (
            <button
              key={q.id}
              onClick={() => goToQuestion(idx)}
              className={cn(
                "relative flex aspect-square items-center justify-center rounded-xl text-xs font-bold transition-all duration-200 active:scale-95 border",
                isActive
                  ? "bg-slate-900 text-white border-slate-900 shadow-md ring-2 ring-slate-900/10"
                  : isAnswered
                    ? "bg-indigo-50 text-indigo-700 border-indigo-100 hover:bg-indigo-100"
                    : "bg-slate-50 text-slate-500 border-slate-100 hover:bg-slate-100 hover:text-slate-700",
              )}
            >
              {idx + 1}
              {/* Miniature answered dot */}
              {isAnswered && !isActive && (
                <span className="absolute bottom-1 right-1 h-1.5 w-1.5 rounded-full bg-indigo-500" />
              )}
            </button>
          );
        })}
      </div>

      {/* Quick status board */}
      <div className="mt-6 pt-4 border-t border-slate-100 space-y-2 text-xs">
        <div className="flex items-center justify-between text-slate-500">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-indigo-500" />
            Sudah Dijawab
          </span>
          <span className="font-bold text-slate-700">{answeredCount}</span>
        </div>
        <div className="flex items-center justify-between text-slate-500">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-slate-200" />
            Belum Dijawab
          </span>
          <span className="font-bold text-slate-700">
            {totalQuestions - answeredCount}
          </span>
        </div>
      </div>

      {/* Quick Submit Button in Sidebar */}
      {answeredCount === totalQuestions && onSubmitQuiz && (
        <button
          onClick={onSubmitQuiz}
          disabled={isSubmitting}
          className="mt-6 w-full flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 py-3 text-xs font-bold text-white shadow-md shadow-emerald-500/10 hover:from-emerald-700 hover:to-teal-700 transition-all duration-200 active:scale-95 cursor-pointer disabled:opacity-50 disabled:pointer-events-none"
        >
          {isSubmitting ? (
            <>
              <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
              Mengirim...
            </>
          ) : (
            <>Kirim Jawaban</>
          )}
        </button>
      )}
    </aside>
  );
}
