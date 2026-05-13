import { useQuery } from "@tanstack/react-query";
import { getQuizAttemptDetails } from "../api/quizzes-api";
import { QUERY_KEYS } from "@/config/query-keys";
import { QuizAttemptDetails } from "../types/quizzes-types";

interface UseQuizAttemptArgs {
  quizId: string;
  attemptId: string;
  enabled?: boolean;
}

export function useQuizAttempt({
  quizId,
  attemptId,
  enabled = true,
}: UseQuizAttemptArgs) {
  return useQuery<QuizAttemptDetails, Error>({
    queryKey: QUERY_KEYS.quizzes.attempt(quizId, attemptId),
    queryFn: () => getQuizAttemptDetails(quizId, attemptId),
    enabled: !!quizId && !!attemptId && enabled,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
}
