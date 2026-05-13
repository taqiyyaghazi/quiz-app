import { useQuery } from "@tanstack/react-query";
import { getQuizzes } from "../api/quizzes-api";
import { QUERY_KEYS } from "@/config";
import { Quiz } from "../types/quizzes-types";

const STALE_TIME = 1000 * 60 * 5; // 5 minutes
const GC_TIME = 1000 * 60 * 10; // 10 minutes

export function useQuizzes() {
  return useQuery<Quiz[]>({
    queryKey: QUERY_KEYS.quizzes.list(),
    queryFn: getQuizzes,
    staleTime: STALE_TIME,
    gcTime: GC_TIME,
  });
}
