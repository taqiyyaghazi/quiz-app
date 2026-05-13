import { apiClient } from "@/lib/api-client";
import { Quiz, QuizDetail } from "../types/quizzes-types";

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
