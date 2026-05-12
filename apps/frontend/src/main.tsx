import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "./index.css";
import App from "./app-component";
import { Toaster } from "@/components/ui/toaster-component";
import { ErrorBoundary } from "./components/error-boundary-component";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false, // Avoid automatic re-fetches when switching browser tabs
      retry: (failureCount, error: unknown) => {
        // Do not retry if the server returned a 401 (unauthorized) or 404 (not found) status
        const err = error as { status?: number; statusCode?: number } | null | undefined;
        const status = err?.status ?? err?.statusCode;
        if (status === 401 || status === 404) return false;
        return failureCount < 3;
      },
    },
  },
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <App />
        <Toaster />
      </QueryClientProvider>
    </ErrorBoundary>
  </StrictMode>,
);

