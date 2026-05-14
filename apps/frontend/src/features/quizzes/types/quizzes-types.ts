import * as z from "zod";

export const optionSchema = z.object({
  id: z.string(),
  content: z.string(),
});

export type Option = z.infer<typeof optionSchema>;

export const questionSchema = z.object({
  id: z.string(),
  content: z.string(),
  category: z.string(),
  pointValue: z.number(),
  options: z.array(optionSchema),
});

export type Question = z.infer<typeof questionSchema>;

export const quizSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  duration: z.number(),
  createdAt: z.string(),
  questionsCount: z.number(),
});

export type Quiz = z.infer<typeof quizSchema>;

export const quizDetailSchema = quizSchema.extend({
  questions: z.array(questionSchema),
});

export type QuizDetail = z.infer<typeof quizDetailSchema>;

export const answerSubmissionSchema = z.object({
  questionId: z.string(),
  optionId: z.string(),
});

export type AnswerSubmission = z.infer<typeof answerSubmissionSchema>;

export const submitQuizPayloadSchema = z.object({
  answers: z.array(answerSubmissionSchema),
});

export type SubmitQuizPayload = z.infer<typeof submitQuizPayloadSchema>;

export const quizAttemptAnswerResultSchema = z.object({
  questionId: z.string(),
  optionId: z.string(),
  isCorrect: z.boolean(),
  correctOptionId: z.string().optional(),
});

export type QuizAttemptAnswerResult = z.infer<
  typeof quizAttemptAnswerResultSchema
>;

export const categoryPerformanceSchema = z.object({
  categoryName: z.string(),
  score: z.number(),
  totalPossibleScore: z.number(),
  percentage: z.number(),
});

export type CategoryPerformance = z.infer<typeof categoryPerformanceSchema>;

export const aiInsightSchema = z.object({
  id: z.string(),
  type: z.string(),
  title: z.string(),
  content: z.string(),
  icon: z.string().optional(),
});

export type AiInsight = z.infer<typeof aiInsightSchema>;

export const quizSubmissionResultSchema = z.object({
  attemptId: z.string(),
  quizId: z.string(),
  userId: z.string(),
  totalScore: z.number(),
  completedAt: z.string(),
  answers: z.array(quizAttemptAnswerResultSchema),
  performanceCategory: z.string(),
  correctCount: z.number(),
  totalQuestions: z.number(),
  accuracy: z.number(),
  totalPointsPossible: z.number(),
  categoryPerformance: z.array(categoryPerformanceSchema).optional(),
  aiInsights: z.array(aiInsightSchema).optional(),
});

export type QuizSubmissionResult = z.infer<typeof quizSubmissionResultSchema>;

export const quizSubmitResponseSchema = z.object({
  attemptId: z.string(),
});

export type QuizSubmitResponse = z.infer<typeof quizSubmitResponseSchema>;

export const quizAttemptDetailsSchema = z.object({
  result: quizSubmissionResultSchema,
  quizDetail: quizDetailSchema,
});

export type QuizAttemptDetails = z.infer<typeof quizAttemptDetailsSchema>;

export const quizAttemptItemSchema = z.object({
  id: z.string(),
  quizId: z.string(),
  userId: z.string(),
  totalScore: z.number(),
  completedAt: z.string(),
  correctAnswersCount: z.number(),
  totalQuestionsCount: z.number(),
  accuracy: z.number(),
  totalPointsPossible: z.number(),
  performanceCategory: z.string(),
});

export type QuizAttemptItem = z.infer<typeof quizAttemptItemSchema>;

export const quizAttemptsResponseSchema = z.object({
  attempts: z.array(quizAttemptItemSchema),
  totalAttempts: z.number(),
  highestScore: z.number(),
  averageAccuracy: z.number(),
  totalPointsPossible: z.number(),
});

export type QuizAttemptsResponse = z.infer<typeof quizAttemptsResponseSchema>;
