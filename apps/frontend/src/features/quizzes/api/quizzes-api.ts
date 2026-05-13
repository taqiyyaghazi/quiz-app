import { apiClient } from "@/lib/api-client";
import { Quiz } from "../types/quizzes-types";

export const getQuizzes = async (): Promise<Quiz[]> => {
  return apiClient<Quiz[]>("/quizzes", {
    method: "GET",
  });
};
