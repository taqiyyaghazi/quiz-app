import { Button } from "@/components/ui/button-component";
import { BarChart2 } from "lucide-react";
import { useState } from "react";
import { Question, QuizAttemptAnswerResult } from "../../types/quizzes-types";
import { QuizResultReviewItem } from "./quiz-result-review-item-component";

interface QuizResultReviewProps {
  questions: Question[];
  answers: QuizAttemptAnswerResult[];
}

export function QuizResultReview({
  questions,
  answers,
}: QuizResultReviewProps) {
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

  const isAllExpanded = questions.every(
    (q) => expandedQuestionIds[q.id],
  );

  const toggleAll = () => {
    if (isAllExpanded) {
      setExpandedQuestionIds({});
    } else {
      const allIds: Record<string, boolean> = {};
      questions.forEach((q) => {
        allIds[q.id] = true;
      });
      setExpandedQuestionIds(allIds);
    }
  };

  return (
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
        {questions.map((question, index) => (
          <QuizResultReviewItem
            key={question.id}
            question={question}
            index={index}
            userAnswer={answers.find((a) => a.questionId === question.id)}
            isExpanded={!!expandedQuestionIds[question.id]}
            onToggle={() => toggleQuestion(question.id)}
          />
        ))}
      </div>
    </div>
  );
}
