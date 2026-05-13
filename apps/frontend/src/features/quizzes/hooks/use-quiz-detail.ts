import { useQuery } from "@tanstack/react-query";
import { getQuizDetail } from "../api/quizzes-api";
import { QUERY_KEYS } from "@/config";
import { QuizDetail } from "../types/quizzes-types";

const STALE_TIME = 1000 * 60 * 2; // 2 minutes
const GC_TIME = 1000 * 60 * 5; // 5 minutes

export function useQuizDetail(id: string) {
  return useQuery<QuizDetail>({
    queryKey: QUERY_KEYS.quizzes.detail(id),
    queryFn: () => getQuizDetail(id),
    staleTime: STALE_TIME,
    gcTime: GC_TIME,
    retry: false,
    enabled: !!id,
  });
}
