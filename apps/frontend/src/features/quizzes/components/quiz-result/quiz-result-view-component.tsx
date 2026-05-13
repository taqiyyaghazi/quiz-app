import { QuizDetail, QuizSubmissionResult } from "../../types/quizzes-types";
import { useQuizReport } from "../../hooks/use-quiz-report";
import { QuizResultHeader } from "./quiz-result-header-component";
import { QuizResultStats } from "./quiz-result-stats-component";
import { QuizResultInsights } from "./quiz-result-insights-component";
import { QuizResultChart } from "./quiz-result-chart-component";
import { QuizResultReview } from "./quiz-result-review-component";
import { QuizResultActions } from "./quiz-result-actions-component";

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
  const { mutate: downloadReport, isPending: isDownloading } = useQuizReport();

  const totalQuestions = quizDetail.questions.length;
  const correctCount = result.answers.filter((a) => a.isCorrect).length;
  const accuracy = Math.round((correctCount / totalQuestions) * 100);

  const totalPointsPossible = quizDetail.questions.reduce(
    (acc, q) => acc + q.pointValue,
    0,
  );

  const handleDownloadPdf = () => {
    downloadReport({
      quizId: quizDetail.id,
      attemptId: result.attemptId,
      quizTitle: quizDetail.title,
    });
  };

  return (
    <main className="container mx-auto px-4 py-8 max-w-4xl animate-in fade-in duration-700">
      <QuizResultHeader 
        title={quizDetail.title} 
        onDownload={handleDownloadPdf} 
        isDownloading={isDownloading} 
      />

      <QuizResultStats 
        totalScore={result.totalScore}
        totalPointsPossible={totalPointsPossible}
        correctCount={correctCount}
        totalQuestions={totalQuestions}
        accuracy={accuracy}
      />

      <QuizResultInsights insights={result.aiInsights} />
      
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
