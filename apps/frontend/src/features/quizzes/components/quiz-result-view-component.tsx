import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { QuizSubmissionResult, QuizDetail } from "../types/quizzes-types";
import { Button } from "@/components/ui/button-component";
import {
  Award,
  CheckCircle2,
  XCircle,
  ArrowLeft,
  Calendar,
  BarChart2,
  HelpCircle,
  Check,
  ChevronDown,
  ChevronUp,
  History,
  Star,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface QuizResultViewProps {
  result: QuizSubmissionResult;
  quizDetail: QuizDetail;
  onBackToDashboard: () => void;
}

export function QuizResultView({
  result,
  quizDetail,
  onBackToDashboard,
}: QuizResultViewProps) {
  const navigate = useNavigate();
  const totalQuestions = quizDetail.questions.length;
  const correctCount = result.answers.filter((a) => a.isCorrect).length;
  const incorrectCount = totalQuestions - correctCount;
  const accuracy = Math.round((correctCount / totalQuestions) * 100);

  // Calculate total points possible
  const totalPointsPossible = quizDetail.questions.reduce(
    (acc, q) => acc + q.pointValue,
    0,
  );

  // Accordion states
  const [expandedQuestionIds, setExpandedQuestionIds] = useState<
    Record<string, boolean>
  >({});

  const toggleQuestion = (questionId: string) => {
    setExpandedQuestionIds((prev) => ({
      ...prev,
      [questionId]: !prev[questionId],
    }));
  };

  const isAllExpanded = quizDetail.questions.every(
    (q) => expandedQuestionIds[q.id],
  );

  const toggleAll = () => {
    if (isAllExpanded) {
      setExpandedQuestionIds({});
    } else {
      const allIds: Record<string, boolean> = {};
      quizDetail.questions.forEach((q) => {
        allIds[q.id] = true;
      });
      setExpandedQuestionIds(allIds);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 pb-16">
      {/* Decorative Top Banner */}
      <div className="relative overflow-hidden bg-slate-900 text-white py-12 md:py-16">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-indigo-500/20 via-slate-900 to-slate-900" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 border border-indigo-400/20 px-3 py-1 text-xs font-bold text-indigo-300 uppercase tracking-wider mb-3">
                Hasil Evaluasi Kuis
              </span>
              <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
                {quizDetail.title}
              </h1>
              <p className="text-slate-400 text-sm mt-1 max-w-xl">
                {quizDetail.description}
              </p>
            </div>
            <div className="flex flex-wrap gap-3 self-start md:self-auto">
              <Button
                onClick={() => navigate(`/quiz/${quizDetail.id}/attempt`)}
                variant="outline"
                className="gap-2 bg-white/10 hover:bg-white/20 text-white border-white/20 active:scale-95 transition-all text-xs font-bold py-5 px-5"
              >
                <History className="h-4 w-4" />
                Lihat Riwayat Percobaan
              </Button>
              <Button
                onClick={onBackToDashboard}
                variant="outline"
                className="gap-2 bg-white/10 hover:bg-white/20 text-white border-white/20 active:scale-95 transition-all text-xs font-bold py-5 px-5"
              >
                <ArrowLeft className="h-4 w-4" />
                Kembali ke Dashboard
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 -mt-8 max-w-4xl relative z-20">
        {/* Main Stats Panel */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-xl shadow-slate-100/50 overflow-hidden mb-8 grid grid-cols-1 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-slate-150/60">
          {/* Main Score Ring Panel */}
          <div className="p-8 flex flex-col items-center justify-center bg-slate-50/30 text-center col-span-1">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">
              Nilai Akhir
            </span>
            <div className="relative flex items-center justify-center">
              {/* Outer Glow Ring */}
              <div className="absolute inset-0 rounded-full bg-emerald-500/10 blur-xl animate-pulse" />
              <div className="h-28 w-28 rounded-full border-4 border-slate-100 flex flex-col items-center justify-center bg-white shadow-lg shadow-slate-200/50">
                <span className="text-3xl font-black text-slate-900 leading-none">
                  {result.totalScore}
                </span>
                <span className="text-[10px] text-slate-400 font-bold uppercase mt-1">
                  Poin
                </span>
              </div>
            </div>
            <p className="text-xs text-slate-500 font-semibold mt-4">
              dari maks. {totalPointsPossible} poin
            </p>
          </div>

          {/* Accuracy Card */}
          <div className="p-6 flex flex-col justify-between col-span-1">
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600">
                <BarChart2 className="h-5 w-5" />
              </div>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Akurasi
              </span>
            </div>
            <div className="mt-4">
              <span className="text-3xl font-black text-slate-900 leading-none">
                {accuracy}%
              </span>
              <div className="w-full bg-slate-100 h-2 rounded-full mt-3 overflow-hidden">
                <div
                  className="bg-indigo-600 h-full rounded-full transition-all duration-500"
                  style={{ width: `${accuracy}%` }}
                />
              </div>
            </div>
          </div>

          {/* Questions Stats Card */}
          <div className="p-6 flex flex-col justify-between col-span-1">
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-xl bg-slate-100 flex items-center justify-center text-slate-600">
                <HelpCircle className="h-5 w-5" />
              </div>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Rincian Soal
              </span>
            </div>
            <div className="mt-4 space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-emerald-600 flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  Benar
                </span>
                <span className="text-slate-800 font-bold">{correctCount}</span>
              </div>
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-red-500 flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-red-400" />
                  Salah
                </span>
                <span className="text-slate-800 font-bold">
                  {incorrectCount}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs font-semibold pt-1 border-t border-slate-100">
                <span className="text-slate-400">Total Soal</span>
                <span className="text-slate-800 font-bold">
                  {totalQuestions}
                </span>
              </div>
            </div>
          </div>

          {/* Date Completed Card */}
          <div className="p-6 flex flex-col justify-between col-span-1">
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600">
                <Calendar className="h-5 w-5" />
              </div>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Penyelesaian
              </span>
            </div>
            <div className="mt-4">
              <p className="text-sm font-bold text-slate-900">
                Selesai Dikerjakan
              </p>
              <p className="text-xs text-slate-400 font-medium mt-1">
                {new Date(result.completedAt).toLocaleString("id-ID", {
                  dateStyle: "medium",
                  timeStyle: "short",
                })}
              </p>
            </div>
          </div>
        </div>

        {/* Performance Category Banner */}
        <div
          className={`mb-8 flex items-center gap-3 rounded-2xl border px-5 py-4 ${
            result.performanceCategory === "Advanced"
              ? "bg-emerald-50 border-emerald-200"
              : result.performanceCategory === "Intermediate"
                ? "bg-amber-50 border-amber-200"
                : "bg-slate-100 border-slate-200"
          }`}
        >
          <div
            className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0 ${
              result.performanceCategory === "Advanced"
                ? "bg-emerald-100 text-emerald-700"
                : result.performanceCategory === "Intermediate"
                  ? "bg-amber-100 text-amber-700"
                  : "bg-slate-200 text-slate-500"
            }`}
          >
            <Star className="h-4 w-4" />
          </div>
          <div>
            <p
              className={`text-xs font-extrabold uppercase tracking-wider ${
                result.performanceCategory === "Advanced"
                  ? "text-emerald-700"
                  : result.performanceCategory === "Intermediate"
                    ? "text-amber-700"
                    : "text-slate-500"
              }`}
            >
              Kategori Performa
            </p>
            <p
              className={`text-base font-black mt-0.5 ${
                result.performanceCategory === "Advanced"
                  ? "text-emerald-800"
                  : result.performanceCategory === "Intermediate"
                    ? "text-amber-800"
                    : "text-slate-700"
              }`}
            >
              {result.performanceCategory === "Advanced" && "🏆 "}
              {result.performanceCategory === "Intermediate" && "⚡ "}
              {result.performanceCategory === "Beginner" && "📚 "}
              {result.performanceCategory}
              <span className="text-xs font-semibold ml-2 opacity-60">
                {result.performanceCategory === "Advanced" &&
                  "(Akurasi ≥ 80%—Luar biasa!)"}
                {result.performanceCategory === "Intermediate" &&
                  "(Akurasi 50–79%—Terus tingkatkan!)"}
                {result.performanceCategory === "Beginner" &&
                  "(Akurasi < 50%—Jangan menyerah!)"}
              </span>
            </p>
          </div>
        </div>

        {/* Detailed Review Header */}
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider">
              Tinjauan Pertanyaan
            </h2>
            <p className="text-xs text-slate-400 font-semibold mt-1">
              Klik pada baris soal untuk memperluas atau memperkecil rincian
              pembahasan.
            </p>
          </div>
          <Button
            onClick={toggleAll}
            variant="outline"
            className="self-start sm:self-auto gap-2 border-slate-200 hover:bg-slate-100/50 text-slate-700 active:scale-95 transition-all text-xs font-bold py-4 px-4 h-9"
          >
            {isAllExpanded ? (
              <>
                <ChevronUp className="h-4 w-4 text-slate-500" />
                Tutup Semua
              </>
            ) : (
              <>
                <ChevronDown className="h-4 w-4 text-slate-500" />
                Buka Semua
              </>
            )}
          </Button>
        </div>

        {/* Question Cards List */}
        <div className="space-y-6">
          {quizDetail.questions.map((question, index) => {
            const answerResult = result.answers.find(
              (a) => a.questionId === question.id,
            );
            const isCorrect = answerResult?.isCorrect ?? false;
            const chosenOptionId = answerResult?.optionId;
            const correctOptionId = answerResult?.correctOptionId;
            const isOpen = !!expandedQuestionIds[question.id];

            return (
              <div
                key={question.id}
                className={cn(
                  "bg-white rounded-3xl border shadow-sm overflow-hidden transition-all duration-300",
                  isCorrect
                    ? "border-emerald-100 shadow-emerald-50/10 hover:shadow-emerald-50/20"
                    : "border-red-100 shadow-red-50/10 hover:shadow-red-50/20",
                  isOpen ? "shadow-md scale-[1.005]" : "",
                )}
              >
                {/* Question Card Header (Accordion Trigger) */}
                <div
                  onClick={() => toggleQuestion(question.id)}
                  className={cn(
                    "px-6 py-4 flex items-center justify-between gap-4 cursor-pointer select-none transition-all duration-200",
                    isCorrect
                      ? "bg-emerald-50/20 hover:bg-emerald-50/45"
                      : "bg-red-50/20 hover:bg-red-50/45",
                    isOpen && "border-b",
                    isOpen
                      ? isCorrect
                        ? "border-emerald-100 bg-emerald-50/30"
                        : "border-red-100 bg-red-50/30"
                      : "",
                  )}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-[10px] font-black text-white">
                      {index + 1}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-200/50 px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-slate-500">
                      {question.category}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-xs font-semibold text-slate-500">
                      {question.pointValue} Poin
                    </span>
                    {isCorrect ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wide text-emerald-800 border border-emerald-200">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" />
                        Benar
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-red-100 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wide text-red-800 border border-red-200">
                        <XCircle className="h-3.5 w-3.5 text-red-700" />
                        Salah
                      </span>
                    )}
                    {/* Rotating Chevron Indicator */}
                    <div
                      className={cn(
                        "h-7 w-7 rounded-lg flex items-center justify-center border transition-all shrink-0",
                        isCorrect
                          ? "bg-emerald-50 border-emerald-100 text-emerald-600 hover:bg-emerald-100"
                          : "bg-red-50 border-red-100 text-red-600 hover:bg-red-100",
                        isOpen &&
                          "bg-slate-900 text-white border-slate-900 hover:bg-slate-800",
                      )}
                    >
                      <ChevronDown
                        className={cn(
                          "h-4 w-4 transition-transform duration-300",
                          isOpen && "rotate-180",
                        )}
                      />
                    </div>
                  </div>
                </div>

                {/* Collapsible Question Card Body */}
                <div
                  className={cn(
                    "grid transition-all duration-300 ease-in-out",
                    isOpen
                      ? "grid-rows-[1fr] opacity-100"
                      : "grid-rows-[0fr] opacity-0",
                  )}
                >
                  <div className="overflow-hidden">
                    <div className="p-6 md:p-8">
                      <h3 className="text-base md:text-lg font-bold text-slate-900 leading-relaxed max-w-3xl">
                        {question.content}
                      </h3>

                      {/* Options List */}
                      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                        {question.options.map((opt, optIdx) => {
                          const letter = String.fromCharCode(65 + optIdx);
                          const isChosen = chosenOptionId === opt.id;
                          const isCorrectAnswer = correctOptionId === opt.id;

                          return (
                            <div
                              key={opt.id}
                              className={cn(
                                "flex items-start gap-4 rounded-2xl p-4 border transition-all duration-250",
                                isCorrectAnswer
                                  ? "bg-emerald-50/60 border-emerald-200 text-slate-900 font-bold shadow-sm shadow-emerald-100/50"
                                  : isChosen
                                    ? "bg-red-50/50 border-red-200 text-slate-900"
                                    : "bg-slate-50/50 border-slate-100 text-slate-600 hover:bg-slate-50/80 hover:border-slate-200",
                              )}
                            >
                              <span
                                className={cn(
                                  "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold transition-all",
                                  isCorrectAnswer
                                    ? "bg-emerald-600 text-white"
                                    : isChosen
                                      ? "bg-red-500 text-white"
                                      : "bg-slate-200 text-slate-600",
                                )}
                              >
                                {letter}
                              </span>
                              <div className="flex-1 mt-0.5">
                                <p className="text-sm font-semibold leading-relaxed">
                                  {opt.content}
                                </p>
                                {/* Badges and tags */}
                                <div className="flex gap-2 mt-1.5">
                                  {isCorrectAnswer && (
                                    <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-emerald-700">
                                      <Check className="h-3 w-3" /> Jawaban
                                      Benar
                                    </span>
                                  )}
                                  {isChosen && !isCorrectAnswer && (
                                    <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-red-600">
                                      Pilihan Anda
                                    </span>
                                  )}
                                  {isChosen && isCorrect && (
                                    <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-emerald-700">
                                      Pilihan Anda (Tepat!)
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Banner back home */}
        <div className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Button
            onClick={() => navigate(`/quiz/${quizDetail.id}/attempt`)}
            variant="outline"
            className="w-full sm:w-auto px-8 py-6 rounded-2xl border-slate-200 hover:bg-slate-100/50 text-slate-700 active:scale-95 transition-all text-sm font-bold gap-2"
          >
            <History className="h-4 w-4 text-indigo-600" />
            Lihat Riwayat Percobaan
          </Button>
          <Button
            onClick={onBackToDashboard}
            className="w-full sm:w-auto px-8 py-6 rounded-2xl bg-slate-900 text-white hover:bg-slate-800 shadow-xl shadow-slate-900/10 active:scale-95 transition-all text-sm font-bold gap-2"
          >
            <Award className="h-4 w-4 text-amber-400 animate-bounce" />
            Kembali ke Dashboard Kuis
          </Button>
        </div>
      </div>
    </div>
  );
}
