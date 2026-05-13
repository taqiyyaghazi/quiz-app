import { useMutation } from "@tanstack/react-query";
import { downloadQuizReport } from "../api/quizzes-api";

interface DownloadArgs {
  quizId: string;
  attemptId: string;
  quizTitle: string;
}

export function useQuizReport() {
  return useMutation({
    mutationFn: async ({ quizId, attemptId }: DownloadArgs) => {
      return downloadQuizReport(quizId, attemptId);
    },
    onSuccess: (blob, variables) => {
      const { quizTitle } = variables;
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute(
        "download",
        `quiz-report-${quizTitle.toLowerCase().replace(/\s+/g, "-")}.pdf`,
      );
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    },
    onError: (error) => {
      console.error("PDF Download error:", error);
      alert("Failed to download PDF report. Please try again later.");
    },
  });
}
