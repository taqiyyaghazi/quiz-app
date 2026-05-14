import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button-component";
import { Modal } from "@/components/ui/modal-component";

interface QuizPlayExitModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function QuizPlayExitModal({
  isOpen,
  onClose,
  onConfirm,
}: QuizPlayExitModalProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} size="sm" showCloseButton={false}>
      <div className="p-6 text-center">
        <div className="mx-auto rounded-full bg-amber-50 p-3.5 text-amber-500 w-12 h-12 flex items-center justify-center mb-4">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <h3 className="text-lg font-bold text-slate-900">Exit Confirmation</h3>
        <p className="mt-2.5 text-xs leading-relaxed text-slate-500">
          Are you sure you want to exit this quiz? All your progress in this
          session will be lost.
        </p>

        <div className="mt-6 flex gap-3">
          <Button
            onClick={onClose}
            variant="outline"
            className="flex-1 font-semibold text-xs border-slate-200 hover:bg-slate-50 text-slate-700"
          >
            Cancel
          </Button>
          <Button
            onClick={onConfirm}
            className="flex-1 font-semibold text-xs bg-red-600 text-white hover:bg-red-700 hover:border-red-700 active:scale-[0.98] transition-all"
          >
            Exit Quiz
          </Button>
        </div>
      </div>
    </Modal>
  );
}
