import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "@/features/auth";
import { LoadingScreen } from "./loading-screen-component";

export function ProtectedRoute() {
  const { isPending, isError } = useAuth();

  if (isPending) {
    return <LoadingScreen message="Verifying session..." />;
  }

  if (isError) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
