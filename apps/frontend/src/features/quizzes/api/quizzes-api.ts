import { apiClient } from "@/lib/api-client";
import {
  Quiz,
  QuizDetail,
  SubmitQuizPayload,
  QuizSubmitResponse,
  QuizAttemptDetails,
  QuizAttemptsResponse,
} from "../types/quizzes-types";

export const getQuizzes = async (): Promise<Quiz[]> => {
  return apiClient<Quiz[]>("/quizzes", {
    method: "GET",
  });
};

export const getQuizDetail = async (id: string): Promise<QuizDetail> => {
  return apiClient<QuizDetail>(`/quizzes/${id}`, {
    method: "GET",
  });
};

export const submitQuiz = async (
  id: string,
  payload: SubmitQuizPayload,
): Promise<QuizSubmitResponse> => {
  return apiClient<QuizSubmitResponse>(`/quizzes/${id}/submit`, {
    method: "POST",
    body: payload,
  });
};

export const getQuizAttemptDetails = async (
  quizId: string,
  attemptId: string,
): Promise<QuizAttemptDetails> => {
  return apiClient<QuizAttemptDetails>(
    `/quizzes/${quizId}/attempts/${attemptId}`,
    {
      method: "GET",
    },
  );
};

export const getQuizAttempts = async (
  quizId: string,
): Promise<QuizAttemptsResponse> => {
  return apiClient<QuizAttemptsResponse>(`/quizzes/${quizId}/attempts`, {
    method: "GET",
  });
};

export const downloadQuizReport = async (
  quizId: string,
  attemptId: string,
): Promise<Blob> => {
  return apiClient<Blob>(`/quizzes/${quizId}/attempts/${attemptId}/download`, {
    responseType: "blob",
  });
};
