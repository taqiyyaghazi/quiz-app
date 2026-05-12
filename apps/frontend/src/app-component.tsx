import { BrowserRouter, Routes, Route } from "react-router-dom";
import LoginPage from "./pages/auth/login-page-component";
import RegisterPage from "./pages/auth/register-page-component";
import DashboardPage from "./pages/dashboard/dashboard-page-component";
import { ProtectedRoute } from "./components/protected-route-component";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route path="/auth/register" element={<RegisterPage />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<DashboardPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
