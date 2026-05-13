import { useState, useEffect } from "react";
import { Quiz } from "../types/quizzes-types";
import { Button } from "@/components/ui/button-component";
import { cn } from "@/lib/utils";
import {
  BookOpen,
  Clock,
  Sparkles,
  X,
  AlertCircle,
  HelpCircle,
  Award,
  ArrowRight,
} from "lucide-react";

interface QuizStartModalProps {
  quiz: Quiz | null;
  onClose: () => void;
  onConfirm: (quiz: Quiz) => void;
}

export function QuizStartModal({
  quiz,
  onClose,
  onConfirm,
}: QuizStartModalProps) {
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (quiz) {
      setActiveQuiz(quiz);
      const timer = setTimeout(() => {
        setIsVisible(true);
      }, 10);
      return () => clearTimeout(timer);
    } else {
      setIsVisible(false);
      const timer = setTimeout(() => {
        setActiveQuiz(null);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [quiz]);

  useEffect(() => {
    if (activeQuiz) {
      document.body.style.overflow = "hidden";
      const handleEscape = (e: KeyboardEvent) => {
        if (e.key === "Escape") onClose();
      };
      window.addEventListener("keydown", handleEscape);
      return () => {
        document.body.style.overflow = "";
        window.removeEventListener("keydown", handleEscape);
      };
    }
  }, [activeQuiz, onClose]);

  if (!activeQuiz) return null;

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div
      onClick={handleBackdropClick}
      className={cn(
        "fixed inset-0 z-50 flex justify-center p-0 transition-all duration-300 ease-out items-end sm:items-center sm:p-4",
        isVisible
          ? "bg-slate-900/40 backdrop-blur-sm opacity-100 pointer-events-auto"
          : "bg-slate-900/0 backdrop-blur-none opacity-0 pointer-events-none",
      )}
    >
      <div
        className={cn(
          "relative flex w-full flex-col bg-white shadow-xl transition-all duration-300 ease-out overflow-hidden",
          // Mobile styles: bottom sheet
          "max-h-[90vh] rounded-t-3xl rounded-b-none border-t border-slate-100/80",
          isVisible
            ? "translate-y-0 opacity-100"
            : "translate-y-full opacity-0",
          // Desktop styles: centered modal popup
          "sm:max-h-[85vh] sm:max-w-lg sm:rounded-2xl sm:border sm:border-slate-100",
          isVisible
            ? "sm:scale-100 sm:translate-y-0 sm:opacity-100"
            : "sm:scale-95 sm:translate-y-4 sm:opacity-0",
        )}
      >
        {/* Mobile drag handle */}
        <div className="flex justify-center py-2.5 bg-slate-50/50 sm:hidden">
          <div className="h-1.5 w-12 rounded-full bg-slate-200" />
        </div>
        {/* Banner with minimalist background */}
        <div className="relative flex items-center justify-between border-b border-slate-100 px-6 pb-5 pt-3 sm:py-5 bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className="rounded-xl p-2.5 bg-slate-100 text-slate-600 shadow-sm">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                <Sparkles className="h-3 w-3 animate-pulse text-amber-500" />
                Challenge
              </span>
              <p className="mt-0.5 text-[11px] font-medium text-slate-400">
                Ready for review
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Content body */}
        <div className="px-6 py-6 overflow-y-auto flex-1">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            {activeQuiz.title}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-500">
            {activeQuiz.description}
          </p>

          {/* Metadata Metrics grid */}
          <div className="mt-6 grid grid-cols-3 gap-3">
            <div className="flex flex-col items-center justify-center rounded-xl bg-slate-50/50 p-3 text-center border border-slate-100/50">
              <Clock className="h-4 w-4 text-slate-500" />
              <span className="mt-1.5 text-xs font-semibold text-slate-700">
                {activeQuiz.duration} Mins
              </span>
              <span className="text-[10px] text-slate-400">Time Limit</span>
            </div>
            <div className="flex flex-col items-center justify-center rounded-xl bg-slate-50/50 p-3 text-center border border-slate-100/50">
              <HelpCircle className="h-4 w-4 text-slate-500" />
              <span className="mt-1.5 text-xs font-semibold text-slate-700">
                10 Questions
              </span>
              <span className="text-[10px] text-slate-400">Total Items</span>
            </div>
            <div className="flex flex-col items-center justify-center rounded-xl bg-slate-50/50 p-3 text-center border border-slate-100/50">
              <Award className="h-4 w-4 text-slate-500" />
              <span className="mt-1.5 text-xs font-semibold text-slate-700">
                70% Score
              </span>
              <span className="text-[10px] text-slate-400">To Pass</span>
            </div>
          </div>

          {/* Rules/Instructions */}
          <div className="mt-6">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Rules & Instructions
            </h4>
            <div className="mt-2.5 space-y-2">
              <div className="flex items-start gap-2.5 text-xs text-slate-500">
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
                <p>
                  Timer akan mulai berjalan segera setelah Anda menekan tombol{" "}
                  <strong>Mulai Kuis</strong>.
                </p>
              </div>
              <div className="flex items-start gap-2.5 text-xs text-slate-500">
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-500" />
                <p>
                  Kuis harus diselesaikan dalam satu sesi. Memuat ulang halaman
                  dapat mereset progres pengerjaan Anda.
                </p>
              </div>
              <div className="flex items-start gap-2.5 text-xs text-slate-500">
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                <p>
                  Pastikan koneksi internet Anda stabil untuk menghindari
                  kegagalan pengiriman jawaban kuis.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Action Buttons Footer */}
        <div className="flex items-center justify-end gap-3 border-t border-slate-100 bg-slate-50/30 px-6 py-4">
          <button
            onClick={onClose}
            className="rounded-lg px-4 py-2 text-xs font-bold text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors"
          >
            Cancel
          </button>
          <Button
            onClick={() => onConfirm(activeQuiz)}
            className="font-semibold text-xs tracking-wide px-5 bg-slate-900 text-white hover:bg-slate-800 transition-all active:scale-[0.98]"
          >
            Mulai Kuis
            <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
