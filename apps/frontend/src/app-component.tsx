import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ProtectedRoute } from "./components/protected-route-component";
import { LoadingScreen } from "./components/loading-screen-component";

const LoginPage = lazy(() => import("./pages/auth/login-page-component"));
const RegisterPage = lazy(() => import("./pages/auth/register-page-component"));
const DashboardPage = lazy(
  () => import("./pages/dashboard/dashboard-page-component"),
);

function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<LoadingScreen message="Loading page..." />}>
        <Routes>
          <Route path="/" element={<LoginPage />} />
          <Route path="/auth/register" element={<RegisterPage />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<DashboardPage />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
