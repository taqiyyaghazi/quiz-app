import { BrowserRouter, Routes, Route } from "react-router-dom";
import HomePage from "./pages/home/home-page-component";
import RegisterPage from "./pages/auth/register-page-component";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/auth/register" element={<RegisterPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
