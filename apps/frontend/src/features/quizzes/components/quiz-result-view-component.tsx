import { Button } from "@/components/ui/button-component";
import { cn } from "@/lib/utils";
import {
  Award,
  BarChart2,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  History,
  Percent,
  Sparkles,
  Star,
  Trophy,
  XCircle,
  Download,
  FileText,
  Loader2
} from "lucide-react";
import { CONFIG } from "@/config";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { QuizDetail, QuizSubmissionResult } from "../types/quizzes-types";

import { InsightCardsComponent } from "./insight-cards-component";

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

  const [isDownloading, setIsDownloading] = useState(false);

  const handleDownloadPdf = async () => {
    setIsDownloading(true);
    try {
      const response = await fetch(
        `${CONFIG.apiUrl}/quizzes/${quizDetail.id}/attempts/${result.attemptId}/download`,
        {
          credentials: "include",
        },
      );

      if (!response.ok) throw new Error("Failed to download PDF report");

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute(
        "download",
        `quiz-report-${quizDetail.title.toLowerCase().replace(/\s+/g, "-")}.pdf`,
      );
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("PDF Download error:", error);
      alert("Failed to download PDF report. Please try again later.");
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <main className="container mx-auto px-4 py-8 max-w-4xl">
      {/* Header Section */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 mb-4">
          <Sparkles className="h-3.5 w-3.5" />
          Quiz Result Analysis
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 mb-2">
          {quizDetail.title}
        </h1>
        <p className="text-slate-500">
          Review your performance and detailed answers below.
        </p>
        <div className="mt-6 flex justify-center">
          <Button
            onClick={handleDownloadPdf}
            disabled={isDownloading}
            className="gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 px-6 rounded-2xl shadow-lg shadow-indigo-100 transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            {isDownloading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            {isDownloading ? "Generating PDF..." : "Download PDF Report"}
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm flex items-center gap-5">
          <div className="h-14 w-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <Trophy className="h-7 w-7" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Total Score
            </p>
            <h3 className="text-2xl font-black text-slate-900 mt-1">
              {result.totalScore}
              <span className="text-sm font-semibold text-slate-400 ml-1">
                / {totalPointsPossible}
              </span>
            </h3>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm flex items-center gap-5">
          <div className="h-14 w-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Correct Answers
            </p>
            <h3 className="text-2xl font-black text-slate-900 mt-1">
              {correctCount}
              <span className="text-sm font-semibold text-slate-400 ml-1">
                / {totalQuestions}
              </span>
            </h3>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm flex items-center gap-5">
          <div className="h-14 w-14 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <Percent className="h-7 w-7" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Accuracy
            </p>
            <h3 className="text-2xl font-black text-slate-900 mt-1">
              {accuracy}%
            </h3>
          </div>
        </div>
      </div>

      {/* AI Insights Section */}
      <InsightCardsComponent insights={result.aiInsights} />
      
      {/* Category Performance Chart */}
      {result.categoryPerformance && result.categoryPerformance.length > 0 && (
        <div className="bg-white rounded-3xl border border-slate-100 p-8 shadow-sm mb-12">
          <div className="flex items-center gap-2 mb-8">
            <div className="h-8 w-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
              <BarChart2 className="h-4 w-4" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">Performance by Category</h2>
          </div>
          
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={result.categoryPerformance}
                layout="vertical"
                margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                <XAxis type="number" domain={[0, 100]} hide />
                <YAxis 
                  dataKey="categoryName" 
                  type="category" 
                  width={120} 
                  axisLine={false} 
                  tickLine={false}
                  tick={{ fill: '#64748b', fontSize: 11, fontWeight: 600 }}
                />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  content={({ active, payload }) => {
                    const data = payload?.[0]?.payload;
                    if (active && data) {
                      return (
                        <div className="bg-white p-3 border border-slate-100 shadow-xl rounded-xl">
                          <p className="text-xs font-bold text-slate-900 mb-1">{data.categoryName}</p>
                          <p className="text-xs text-slate-500">
                            Score: <span className="text-indigo-600 font-bold">{data.score}</span> / {data.totalPossibleScore}
                          </p>
                          <p className="text-xs text-slate-500">
                            Accuracy: <span className="text-indigo-600 font-bold">{data.percentage}%</span>
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar 
                  dataKey="percentage" 
                  radius={[0, 10, 10, 0]} 
                  barSize={16}
                >
                  {result.categoryPerformance.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={entry.percentage >= 80 ? '#10b981' : entry.percentage >= 50 ? '#f59e0b' : '#ef4444'} 
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Answers Section */}
      <div className="bg-white rounded-3xl border border-slate-100 overflow-hidden shadow-sm">
        <div className="px-6 py-5 bg-slate-50/50 border-b border-slate-100 flex items-center justify-between">
          <h2 className="font-bold text-slate-900 flex items-center gap-2">
            <BarChart2 className="h-4 w-4 text-indigo-500" />
            Detailed Review
          </h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleAll}
            className="text-xs font-bold text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50"
          >
            {isAllExpanded ? "Collapse All" : "Expand All"}
          </Button>
        </div>

        <div className="divide-y divide-slate-100">
          {quizDetail.questions.map((question, index) => {
            const userAnswer = result.answers.find(
              (a) => a.questionId === question.id,
            );
            const isCorrect = userAnswer?.isCorrect;
            const isExpanded = expandedQuestionIds[question.id];

            return (
              <div key={question.id} className="flex flex-col">
                <button
                  onClick={() => toggleQuestion(question.id)}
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
          })}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-4">
        <Button
          onClick={() => navigate(`/quiz/${quizDetail.id}/attempt`)}
          variant="outline"
          className="w-full sm:w-auto px-6 py-5 rounded-xl border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs gap-2"
        >
          <History className="h-4 w-4 text-indigo-600" />
          View Attempt History
        </Button>
        <Button
          onClick={handleDownloadPdf}
          disabled={isDownloading}
          variant="outline"
          className="w-full sm:w-auto px-6 py-5 rounded-xl border-indigo-100 bg-indigo-50/30 hover:bg-indigo-50 text-indigo-700 font-bold text-xs gap-2"
        >
          {isDownloading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <FileText className="h-4 w-4" />
          )}
          Download Detail PDF
        </Button>
        <Button
          onClick={onBackToDashboard}
          className="w-full sm:w-auto px-6 py-5 rounded-xl bg-slate-900 text-white hover:bg-slate-800 shadow-sm font-bold text-xs gap-2"
        >
          <Award className="h-4 w-4 text-amber-400" />
          Back to Dashboard
        </Button>
      </div>
    </main>
  );
}
