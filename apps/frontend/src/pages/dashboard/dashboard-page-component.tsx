import { Navbar } from "@/components/navbar-component";
import { useDocumentTitle } from "@/hooks/use-document-title";

export default function DashboardPage() {
  useDocumentTitle("Dashboard");

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 p-8">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Dashboard
        </h1>
        <p className="mt-4 text-slate-600">
          Welcome to your dashboard. Here you can manage your quizzes and view
          your progress.
        </p>
      </main>
    </div>
  );
}
