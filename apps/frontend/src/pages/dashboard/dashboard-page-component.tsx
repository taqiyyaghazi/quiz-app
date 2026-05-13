import { Navbar } from "@/components/navbar-component";
import { useDocumentTitle } from "@/hooks/use-document-title";
import { QuizList } from "@/features/quizzes";
import { Sparkles } from "lucide-react";

export default function DashboardPage() {
  useDocumentTitle("Dashboard");

  return (
    <div className="min-h-screen flex flex-col bg-slate-50/50 dark:bg-slate-950/20">
      <Navbar />
      <main className="flex-1 container mx-auto px-4 py-8">
        {/* Header Section */}
        <div className="mb-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300">
              <Sparkles className="h-3.5 w-3.5" />
              Welcome Back
            </div>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              Choose Your Challenge
            </h1>
            <p className="mt-1.5 text-slate-500 dark:text-slate-400">
              Select an interactive developer quiz to test your technical skills
              and validate your knowledge.
            </p>
          </div>
        </div>

        {/* Quiz List Container */}
        <div className="relative">
          <QuizList />
        </div>
      </main>
    </div>
  );
}
