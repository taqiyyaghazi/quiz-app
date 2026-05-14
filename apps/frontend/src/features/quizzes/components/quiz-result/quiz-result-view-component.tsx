import { QuizDetail, QuizSubmissionResult } from "../../types/quizzes-types";
import { useQuizReport } from "../../hooks/use-quiz-report";
import { QuizResultHeader } from "./quiz-result-header-component";
import { QuizResultStats } from "./quiz-result-stats-component";
import { QuizResultInsights } from "./quiz-result-insights-component";
import { QuizResultChart } from "./quiz-result-chart-component";
import { QuizResultReview } from "./quiz-result-review-component";
import { QuizResultActions } from "./quiz-result-actions-component";
import { Breadcrumb } from "@/components/ui/breadcrumb-component";

interface QuizResultViewProps {
  result: QuizSubmissionResult;
  quizDetail: QuizDetail;
  onBackToDashboard: () => void;
  onRetake: () => void;
  onRefresh?: () => void;
  isRefreshing?: boolean;
}

export function QuizResultView({
  result,
  quizDetail,
  onBackToDashboard,
  onRetake,
  onRefresh,
  isRefreshing,
}: QuizResultViewProps) {
  const { mutate: downloadReport, isPending: isDownloading } = useQuizReport();

  const handleDownloadPdf = () => {
    downloadReport({
      quizId: quizDetail.id,
      attemptId: result.attemptId,
      quizTitle: quizDetail.title,
    });
  };

  return (
    <main className="container mx-auto px-4 py-8 max-w-4xl animate-in fade-in duration-700">
      <Breadcrumb
        items={[
          { label: "Quizzes", href: "/dashboard" },
          { label: quizDetail.title, href: `/quiz/${quizDetail.id}/attempt` },
          { label: "Attempt Detail", active: true },
        ]}
        className="mb-6"
      />

      <QuizResultHeader
        title={quizDetail.title}
        performanceCategory={result.performanceCategory}
        onDownload={handleDownloadPdf}
        onRetake={onRetake}
        isDownloading={isDownloading}
      />

      <QuizResultStats
        totalScore={result.totalScore}
        totalPointsPossible={result.totalPointsPossible}
        correctCount={result.correctCount}
        totalQuestions={result.totalQuestions}
        accuracy={result.accuracy}
      />

      <QuizResultInsights
        insights={result.aiInsights}
        onRefresh={onRefresh}
        isRefreshing={isRefreshing}
      />

      <QuizResultChart categoryPerformance={result.categoryPerformance || []} />

      <QuizResultReview
        questions={quizDetail.questions}
        answers={result.answers}
      />

      <QuizResultActions
        quizId={quizDetail.id}
        onBackToDashboard={onBackToDashboard}
        onDownload={handleDownloadPdf}
        isDownloading={isDownloading}
      />
    </main>
  );
}
