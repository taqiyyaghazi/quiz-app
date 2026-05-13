import { CONFIG } from "@/config";
import { apiClient } from "@/lib/api-client";
import {
  Quiz,
  QuizDetail,
  SubmitQuizPayload,
  QuizSubmitResponse,
  QuizAttemptDetails,
  QuizAttemptItem,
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
): Promise<QuizAttemptItem[]> => {
  return apiClient<QuizAttemptItem[]>(`/quizzes/${quizId}/attempts`, {
    method: "GET",
  });
};

export const downloadQuizReport = async (
  quizId: string,
  attemptId: string,
): Promise<Blob> => {
  const response = await fetch(
    `${CONFIG.apiUrl}/quizzes/${quizId}/attempts/${attemptId}/download`,
    {
      credentials: "include",
    },
  );

  if (!response.ok) {
    throw new Error("Failed to download PDF report");
  }

  return response.blob();
};
