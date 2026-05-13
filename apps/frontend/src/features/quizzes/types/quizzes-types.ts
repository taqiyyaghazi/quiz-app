export interface Quiz {
  id: string;
  title: string;
  description: string;
  duration: number;
  createdAt: string;
  questionsCount: number;
}

export interface Option {
  id: string;
  content: string;
}

export interface Question {
  id: string;
  content: string;
  category: string;
  pointValue: number;
  options: Option[];
}

export interface QuizDetail {
  id: string;
  title: string;
  description: string;
  duration: number;
  createdAt: string;
  questions: Question[];
}

export interface AnswerSubmission {
  questionId: string;
  optionId: string;
}

export interface SubmitQuizPayload {
  answers: AnswerSubmission[];
}

export interface QuizAttemptAnswerResult {
  questionId: string;
  optionId: string;
  isCorrect: boolean;
  correctOptionId?: string;
}

export interface CategoryPerformance {
  categoryName: string;
  score: number;
  totalPossibleScore: number;
  percentage: number;
}

export interface AiInsight {
  id: string;
  type: string;
  title: string;
  content: string;
  icon?: string;
}

export interface QuizSubmissionResult {
  attemptId: string;
  quizId: string;
  userId: string;
  totalScore: number;
  completedAt: string;
  answers: QuizAttemptAnswerResult[];
  performanceCategory: string;
  categoryPerformance?: CategoryPerformance[];
  aiInsights?: AiInsight[];
}

export interface QuizSubmitResponse {
  attemptId: string;
}

export interface QuizAttemptDetails {
  result: QuizSubmissionResult;
  quizDetail: QuizDetail;
}

export interface QuizAttemptItem {
  id: string;
  quizId: string;
  userId: string;
  totalScore: number;
  completedAt: string;
  correctAnswersCount: number;
  totalQuestionsCount: number;
  performanceCategory: string;
}
