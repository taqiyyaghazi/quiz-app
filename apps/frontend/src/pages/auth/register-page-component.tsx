import { Navbar } from "@/components/navbar-component";
import { RegisterForm } from "@/features/auth";
import { useDocumentTitle } from "@/hooks/use-document-title";

export default function RegisterPage() {
  useDocumentTitle("Register");

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Create an account
            </h1>
            <p className="text-sm text-slate-500 mt-2">
              Enter your details below to register
            </p>
          </div>

          <RegisterForm />
        </div>
      </main>
    </div>
  );
}
