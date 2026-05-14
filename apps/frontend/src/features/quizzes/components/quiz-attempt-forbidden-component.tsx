import { ShieldAlert, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button-component";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

export function QuizAttemptForbidden() {
  const navigate = useNavigate();

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-lg relative"
      >
        {/* Background Decorative Elements */}
        <div className="absolute -top-24 -left-24 w-64 h-64 bg-red-100/50 rounded-full blur-3xl" />
        <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-amber-100/50 rounded-full blur-3xl" />

        <div className="relative overflow-hidden rounded-[2.5rem] border border-red-100/50 bg-white/80 backdrop-blur-xl p-12 text-center shadow-[0_32px_64px_-16px_rgba(220,38,38,0.1)]">
          <div className="mx-auto mb-8 flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-br from-red-50 to-red-100/50 text-red-600 shadow-inner">
            <ShieldAlert className="h-12 w-12" />
          </div>

          <h2 className="mb-4 text-3xl font-black tracking-tight text-slate-900">
            Access Restricted
          </h2>

          <p className="mb-10 text-lg leading-relaxed text-slate-500">
            You don&apos;t have permission to view this quiz attempt.
            This result belongs to another student.
          </p>

          <div className="flex flex-col gap-4 sm:flex-row sm:justify-center">
            <Button
              onClick={() => navigate("/dashboard", { replace: true })}
              size="lg"
              className="group relative flex items-center justify-center gap-2 overflow-hidden rounded-2xl bg-slate-900 px-8 py-4 font-bold text-white transition-all hover:bg-slate-800 hover:shadow-lg active:scale-[0.98]"
            >
              <ArrowLeft className="h-5 w-5 transition-transform group-hover:-translate-x-1" />
              Return to Dashboard
            </Button>
          </div>
        </div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="mt-8 text-center text-sm font-medium text-slate-400"
        >
          If you believe this is an error, please contact your instructor.
        </motion.p>
      </motion.div>
    </div>
  );
}
