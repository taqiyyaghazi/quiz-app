import { useQuery } from "@tanstack/react-query";
import { getMe } from "../api/auth-api";
import { QUERY_KEYS } from "@/config";
import { User } from "../types/auth-types";

const STALE_TIME = 1000 * 60 * 5; // 5 minutes
const GC_TIME = 1000 * 60 * 10; // 10 minutes

export function useAuth() {
  return useQuery<User>({
    queryKey: QUERY_KEYS.auth.me(),
    queryFn: getMe,
    retry: false,
    staleTime: STALE_TIME,
    gcTime: GC_TIME,
  });
}
