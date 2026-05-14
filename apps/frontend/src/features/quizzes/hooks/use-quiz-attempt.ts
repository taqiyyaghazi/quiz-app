import { useQuery } from "@tanstack/react-query";
import { getQuizAttemptDetails } from "../api/quizzes-api";
import { QUERY_KEYS } from "@/config/query-keys";
import { QuizAttemptDetails } from "../types/quizzes-types";
import { ApiError } from "@/lib/api-client";

interface UseQuizAttemptArgs {
  quizId: string;
  attemptId: string;
  enabled?: boolean;
}

const STALE_TIME = 1000 * 60 * 5;
const GC_TIME = 1000 * 60 * 10;

export function useQuizAttempt({
  quizId,
  attemptId,
  enabled = true,
}: UseQuizAttemptArgs) {
  return useQuery<QuizAttemptDetails, ApiError>({
    queryKey: QUERY_KEYS.quizzes.attempt(quizId, attemptId),
    queryFn: () => getQuizAttemptDetails(quizId, attemptId),
    enabled: !!quizId && !!attemptId && enabled,
    staleTime: STALE_TIME,
    gcTime: GC_TIME,
  });
}
