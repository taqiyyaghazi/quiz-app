import { Link } from "react-router-dom";
import { Navbar } from "@/components/navbar-component";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 p-8 text-center">
        <h1 className="text-4xl font-bold tracking-tight text-slate-900">
          Welcome to QuizApp
        </h1>
        <p className="mt-4 text-slate-600 max-w-2xl mx-auto">
          The ultimate platform for creating and taking quizzes.
        </p>
        <div className="mt-8 flex justify-center gap-4">
          <Link
            to="/auth/register"
            className="rounded-md bg-slate-900 px-6 py-3 text-sm font-medium text-white hover:bg-slate-800 transition-colors"
          >
            Get Started
          </Link>
        </div>
      </main>
    </div>
  );
}
