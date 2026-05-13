import { useMutation } from "@tanstack/react-query";
import { submitQuiz } from "../api/quizzes-api";
import { SubmitQuizPayload, QuizSubmitResponse } from "../types/quizzes-types";
import { useToast } from "@/hooks/use-toast";

interface UseSubmitQuizArgs {
  id: string;
  onSuccess?: (data: QuizSubmitResponse) => void;
  onError?: (error: Error) => void;
}

export function useSubmitQuiz({ id, onSuccess, onError }: UseSubmitQuizArgs) {
  const { toast } = useToast();

  return useMutation<QuizSubmitResponse, Error, SubmitQuizPayload>({
    mutationFn: (payload) => submitQuiz(id, payload),
    onSuccess: (data) => {
      toast({
        title: "Kuis Berhasil Dikirim!",
        description: "Jawaban Anda telah berhasil dianalisis dan disimpan.",
      });
      if (onSuccess) {
        onSuccess(data);
      }
    },
    onError: (error) => {
      const errMsg = error?.message || "Terjadi kesalahan saat mengirim kuis.";
      toast({
        variant: "destructive",
        title: "Gagal Mengirim Kuis",
        description: errMsg,
      });
      if (onError) {
        onError(error);
      }
    },
  });
}
