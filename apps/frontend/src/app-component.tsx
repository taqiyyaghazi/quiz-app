import { lazy, Suspense } from "react";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { ProtectedRoute } from "./components/protected-route-component";
import { LoadingScreen } from "./components/loading-screen-component";

const LoginPage = lazy(() => import("./pages/auth/login-page-component"));
const RegisterPage = lazy(() => import("./pages/auth/register-page-component"));
const DashboardPage = lazy(
  () => import("./pages/dashboard/dashboard-page-component"),
);
const QuizDetailPage = lazy(
  () => import("./pages/quiz/quiz-detail-page-component"),
);
const QuizAttemptPage = lazy(
  () => import("./pages/quiz/quiz-attempt-page-component"),
);
const QuizAttemptsPage = lazy(
  () => import("./pages/quiz/quiz-attempts-page-component"),
);

const router = createBrowserRouter([
  {
    path: "/",
    element: <LoginPage />,
  },
  {
    path: "/auth/register",
    element: <RegisterPage />,
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        path: "/dashboard",
        element: <DashboardPage />,
      },
      {
        path: "/quiz/:id",
        element: <QuizDetailPage />,
      },
      {
        path: "/quiz/:quizId/attempt",
        element: <QuizAttemptsPage />,
      },
      {
        path: "/quiz/:quizId/attempt/:attemptId",
        element: <QuizAttemptPage />,
      },
    ],
  },
]);

function App() {
  return (
    <Suspense fallback={<LoadingScreen message="Loading page..." />}>
      <RouterProvider router={router} />
    </Suspense>
  );
}

export default App;
