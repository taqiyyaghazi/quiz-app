import { Navigate, Outlet } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getMe } from "@/features/auth/api/auth-api";
import { QUERY_KEYS } from "@/config";
import { LoadingScreen } from "./loading-screen-component";

export function ProtectedRoute() {
  const { isPending, isError } = useQuery({
    queryKey: QUERY_KEYS.auth.me(),
    queryFn: getMe,
    retry: false,
  });

  if (isPending) {
    return <LoadingScreen message="Verifying session..." />;
  }

  if (isError) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
