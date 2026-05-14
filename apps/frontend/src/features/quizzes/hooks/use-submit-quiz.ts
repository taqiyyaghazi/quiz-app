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
        title: "Quiz Successfully Submitted!",
        description: "Your answers have been successfully analyzed and saved.",
      });
      if (onSuccess) {
        onSuccess(data);
      }
    },
    onError: (error) => {
      const errMsg =
        error?.message || "An error occurred while submitting the quiz.";
      toast({
        variant: "destructive",
        title: "Failed to Submit Quiz",
        description: errMsg,
      });
      if (onError) {
        onError(error);
      }
    },
  });
}
