import { useQuery } from "@tanstack/react-query";
import { getQuizAttempts } from "../api/quizzes-api";
import { QUERY_KEYS } from "@/config/query-keys";
import { QuizAttemptsResponse } from "../types/quizzes-types";

interface UseQuizAttemptsArgs {
  quizId: string;
  enabled?: boolean;
}

export function useQuizAttempts({
  quizId,
  enabled = true,
}: UseQuizAttemptsArgs) {
  return useQuery<QuizAttemptsResponse, Error>({
    queryKey: QUERY_KEYS.quizzes.attemptsList(quizId),
    queryFn: () => getQuizAttempts(quizId),
    enabled: !!quizId && enabled,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
}
