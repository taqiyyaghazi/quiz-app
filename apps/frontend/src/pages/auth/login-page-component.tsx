import { Link } from "react-router-dom";
import { Navbar } from "@/components/navbar-component";
import { LoginForm } from "@/features/auth";
import { useDocumentTitle } from "@/hooks/use-document-title";

export default function LoginPage() {
  useDocumentTitle("Login");

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Welcome back
            </h1>
            <p className="text-sm text-slate-500 mt-2">
              Enter your credentials to access your account
            </p>
          </div>

          <LoginForm />

          <div className="mt-4 text-center text-sm text-slate-600">
            Don&apos;t have an account?{" "}
            <Link
              to="/auth/register"
              className="font-medium text-slate-900 hover:underline"
            >
              Register here
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
