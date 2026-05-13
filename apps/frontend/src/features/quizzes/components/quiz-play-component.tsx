import { useEffect, useState } from "react";
import { useNavigate, useBlocker } from "react-router-dom";
import { QuizDetail } from "../types/quizzes-types";
import { useQuizStore } from "../store/use-quiz-store";
import { Button } from "@/components/ui/button-component";
import { Modal } from "@/components/ui/modal-component";
import { cn } from "@/lib/utils";
import {
  Clock,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Award,
  BookOpen,
  ArrowLeft,
  AlertTriangle,
  CheckCircle,
} from "lucide-react";

interface QuizPlayProps {
  quiz: QuizDetail;
}

export function QuizPlay({ quiz }: QuizPlayProps) {
  const navigate = useNavigate();
  const [showExitConfirm, setShowExitConfirm] = useState(false);

  // Extract store variables and actions
  const {
    answers,
    timeLeft,
    currentQuestionIndex,
    isCompleted,
    initQuiz,
    setAnswer,
    nextQuestion,
    prevQuestion,
    goToQuestion,
    tickTime,
    resetQuiz,
  } = useQuizStore();

  const totalQuestions = quiz.questions.length;
  const currentQuestion = quiz.questions[currentQuestionIndex];
  const answeredCount = Object.keys(answers).length;

  // Initialize quiz state on mount, reset on unmount
  useEffect(() => {
    initQuiz(quiz.duration);
    return () => {
      resetQuiz();
    };
  }, [quiz.id, quiz.duration, initQuiz, resetQuiz]);

  // Countdown timer effect
  useEffect(() => {
    if (isCompleted) return;

    const timer = setInterval(() => {
      tickTime();
    }, 1000);

    return () => clearInterval(timer);
  }, [isCompleted, tickTime]);

  // Handle choice selection
  const handleSelectOption = (optionId: string) => {
    if (isCompleted || !currentQuestion) return;
    setAnswer(currentQuestion.id, optionId);
  };

  // Format time (MM:SS)
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // Alert/Pulse conditions for Low Time (less than 1 minute)
  const isLowTime = timeLeft > 0 && timeLeft <= 60;

  // React Router blocker for handling browser back/forward and internal navigation
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      !isCompleted && currentLocation.pathname !== nextLocation.pathname,
  );

  // Exit Quiz safely confirmation
  const handleExitQuiz = () => {
    setShowExitConfirm(true);
  };

  const handleCancelExit = () => {
    if (blocker.state === "blocked") {
      blocker.reset();
    }
    setShowExitConfirm(false);
  };

  const handleConfirmExit = () => {
    if (blocker.state === "blocked") {
      blocker.proceed();
    } else {
      setShowExitConfirm(false);
      navigate("/dashboard");
    }
  };

  if (!currentQuestion) return null;

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col relative overflow-x-hidden">
      {/* Header Panel */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-100 bg-white/80 backdrop-blur-md">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={handleExitQuiz}
              className="group flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 hover:border-slate-300 hover:text-slate-800 transition-all"
            >
              <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
            </button>
            <div className="hidden sm:block">
              <h1 className="text-sm font-bold text-slate-900 truncate max-w-[200px] md:max-w-[400px]">
                {quiz.title}
              </h1>
              <p className="text-[10px] text-slate-400 font-medium">
                Safe Multi-Choice Assessment Workspace
              </p>
            </div>
          </div>

          {/* Gamified Stat Bar */}
          <div className="flex items-center gap-4">
            <div className="hidden lg:flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
              <Sparkles className="h-3.5 w-3.5 text-amber-500 animate-pulse" />
              <span>
                Progress:{" "}
                <strong className="text-slate-900">{answeredCount}</strong> /{" "}
                {totalQuestions}
              </span>
            </div>

            {/* Countdown widget */}
            <div
              className={cn(
                "flex items-center gap-2 rounded-2xl px-4 py-2 transition-all duration-300",
                isLowTime
                  ? "bg-red-50 border border-red-100 text-red-600 animate-pulse shake-lowtime"
                  : "bg-slate-900 text-white shadow-md shadow-slate-900/10",
              )}
            >
              <Clock
                className={cn(
                  "h-4 w-4",
                  isLowTime && "animate-spin text-red-500",
                )}
                style={{ animationDuration: isLowTime ? "3s" : "1s" }}
              />
              <span className="font-mono text-sm font-bold tracking-wider">
                {formatTime(timeLeft)}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Workspace Body */}
      <main className="flex-1 container mx-auto px-4 py-6 md:py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Navigation Grid (Sidebar) - Displays indices */}
        <aside className="lg:col-span-3 order-2 lg:order-1 bg-white border border-slate-100/80 rounded-2xl p-5 shadow-sm">
          <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">
            Navigasi Soal
          </h2>
          <div className="grid grid-cols-5 gap-2.5">
            {quiz.questions.map((q, idx) => {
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
        </aside>

        {/* Question Display Card (Main Area) */}
        <section className="lg:col-span-9 order-1 lg:order-2 flex flex-col gap-4">
          {/* Question card */}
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
                      onClick={() => handleSelectOption(opt.id)}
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
                onClick={prevQuestion}
                disabled={currentQuestionIndex === 0}
                variant="outline"
                className="gap-1.5 border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs"
              >
                <ChevronLeft className="h-4 w-4" />
                Kembali
              </Button>

              {currentQuestionIndex < totalQuestions - 1 ? (
                <Button
                  onClick={() => nextQuestion(totalQuestions)}
                  className="gap-1.5 bg-slate-900 text-white hover:bg-slate-800 font-bold text-xs active:scale-95"
                >
                  Lanjut
                  <ChevronRight className="h-4 w-4" />
                </Button>
              ) : (
                <div className="flex items-center gap-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100 px-3 py-1.5 text-xs font-bold shadow-sm">
                  <CheckCircle className="h-3.5 w-3.5 text-emerald-600 animate-bounce" />
                  <span>Kuis Selesai Dikerjakan!</span>
                </div>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* Timeout Blocker Overlay Portal Modal */}
      {isCompleted && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 backdrop-blur-md p-4 animate-in fade-in duration-300">
          <div className="relative flex w-full max-w-md flex-col bg-white shadow-2xl rounded-2xl border border-slate-100 p-8 text-center animate-in zoom-in-95 duration-300">
            <div className="mx-auto rounded-full bg-red-50 p-4 text-red-600 animate-bounce">
              <AlertTriangle className="h-10 w-10" />
            </div>
            <h2 className="mt-5 text-2xl font-black text-slate-900 tracking-tight">
              Sesi Kuis Berakhir!
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-500">
              Waktu mengerjakan kuis ini telah habis. Hasil pengerjaan Anda
              telah tersimpan secara otomatis di sistem local.
            </p>

            {/* Summary details stats inside block modal */}
            <div className="mt-6 rounded-xl bg-slate-50 p-4 grid grid-cols-2 gap-2 text-center border border-slate-100">
              <div>
                <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                  Total Soal
                </span>
                <span className="text-xl font-bold text-slate-800">
                  {totalQuestions}
                </span>
              </div>
              <div>
                <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                  Dijawab
                </span>
                <span className="text-xl font-bold text-slate-800">
                  {answeredCount}
                </span>
              </div>
            </div>

            <Button
              onClick={() => navigate("/dashboard")}
              className="mt-6 w-full font-bold text-xs bg-slate-900 text-white hover:bg-slate-800 py-3 rounded-xl transition-all active:scale-[0.98]"
            >
              Kembali ke Dashboard
            </Button>
          </div>
        </div>
      )}

      {/* Exit Confirmation Modal */}
      <Modal
        isOpen={blocker.state === "blocked" || showExitConfirm}
        onClose={handleCancelExit}
        size="sm"
        showCloseButton={false}
      >
        <div className="p-6 text-center">
          <div className="mx-auto rounded-full bg-amber-50 p-3.5 text-amber-500 w-12 h-12 flex items-center justify-center mb-4">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-900">
            Konfirmasi Keluar
          </h3>
          <p className="mt-2.5 text-xs leading-relaxed text-slate-500">
            Apakah Anda yakin ingin keluar dari kuis ini? Semua progres
            pengerjaan Anda pada sesi ini akan hilang.
          </p>

          <div className="mt-6 flex gap-3">
            <Button
              onClick={handleCancelExit}
              variant="outline"
              className="flex-1 font-semibold text-xs border-slate-200 hover:bg-slate-50 text-slate-700"
            >
              Batal
            </Button>
            <Button
              onClick={handleConfirmExit}
              className="flex-1 font-semibold text-xs bg-red-600 text-white hover:bg-red-700 hover:border-red-700 active:scale-[0.98] transition-all"
            >
              Keluar Kuis
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
