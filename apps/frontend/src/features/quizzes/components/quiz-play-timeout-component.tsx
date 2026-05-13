import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button-component";

interface QuizPlayTimeoutProps {
  isCompleted: boolean;
  totalQuestions: number;
  answeredCount: number;
  onGoToDashboard: () => void;
}

export function QuizPlayTimeout({
  isCompleted,
  totalQuestions,
  answeredCount,
  onGoToDashboard,
}: QuizPlayTimeoutProps) {
  if (!isCompleted) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 backdrop-blur-md p-4 animate-in fade-in duration-300">
      <div className="relative flex w-full max-w-md flex-col bg-white shadow-2xl rounded-2xl border border-slate-100 p-8 text-center animate-in zoom-in-95 duration-300">
        <div className="mx-auto rounded-full bg-red-50 p-4 text-red-600 animate-bounce">
          <AlertTriangle className="h-10 w-10" />
        </div>
        <h2 className="mt-5 text-2xl font-black text-slate-900 tracking-tight">
          Sesi Kuis Berakhir!
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-500">
          Waktu mengerjakan kuis ini telah habis. Hasil pengerjaan Anda telah
          tersimpan secara otomatis di sistem local.
        </p>

        {/* Summary details stats inside block modal */}
        <div className="mt-6 rounded-xl bg-slate-50 p-4 grid grid-cols-2 gap-2 text-center border border-slate-100">
          <div>
            <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">
              Total Soal
            </span>
            <span className="text-xl font-bold text-slate-800">
              {totalQuestions}
            </span>
          </div>
          <div>
            <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">
              Dijawab
            </span>
            <span className="text-xl font-bold text-slate-800">
              {answeredCount}
            </span>
          </div>
        </div>

        <Button
          onClick={onGoToDashboard}
          className="mt-6 w-full font-bold text-xs bg-slate-900 text-white hover:bg-slate-800 py-3 rounded-xl transition-all active:scale-[0.98]"
        >
          Kembali ke Dashboard
        </Button>
      </div>
    </div>
  );
}
