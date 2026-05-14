import { useQuery } from "@tanstack/react-query";
import { getQuizAttempts } from "../api/quizzes-api";
import { QUERY_KEYS } from "@/config/query-keys";
import { QuizAttemptsResponse } from "../types/quizzes-types";

interface UseQuizAttemptsArgs {
  quizId: string;
  enabled?: boolean;
}

const STALE_TIME = 1000 * 60 * 5;
const GC_TIME = 1000 * 60 * 10;

export function useQuizAttempts({
  quizId,
  enabled = true,
}: UseQuizAttemptsArgs) {
  return useQuery<QuizAttemptsResponse, Error>({
    queryKey: QUERY_KEYS.quizzes.attemptsList(quizId),
    queryFn: () => getQuizAttempts(quizId),
    enabled: !!quizId && enabled,
    staleTime: STALE_TIME,
    gcTime: GC_TIME,
  });
}
