import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

interface QuizState {
  activeQuizId: string | null;
  answers: Record<string, string>; // Maps questionId -> optionId
  timeLeft: number; // in seconds
  currentQuestionIndex: number;
  isCompleted: boolean;
  initQuiz: (quizId: string, durationInMinutes: number) => void;
  setAnswer: (questionId: string, optionId: string) => void;
  nextQuestion: (totalQuestionsCount: number) => void;
  prevQuestion: () => void;
  goToQuestion: (index: number) => void;
  tickTime: () => void;
  resetQuiz: () => void;
  completeQuiz: () => void;
}

export const useQuizStore = create<QuizState>()(
  persist(
    (set) => ({
      activeQuizId: null,
      answers: {},
      timeLeft: 0,
      currentQuestionIndex: 0,
      isCompleted: false,

      initQuiz: (quizId, durationInMinutes) =>
        set((state) => {
          // Jika kuis yang sama sudah berjalan dan ada statenya, jangan reset
          if (state.activeQuizId === quizId) {
            return state;
          }
          // Jika ini kuis baru, inisialisasi ulang
          return {
            activeQuizId: quizId,
            answers: {},
            timeLeft: durationInMinutes * 60,
            currentQuestionIndex: 0,
            isCompleted: false,
          };
        }),

      setAnswer: (questionId, optionId) =>
        set((state) => ({
          answers: {
            ...state.answers,
            [questionId]: optionId,
          },
        })),

      nextQuestion: (totalQuestionsCount) =>
        set((state) => ({
          currentQuestionIndex:
            state.currentQuestionIndex < totalQuestionsCount - 1
              ? state.currentQuestionIndex + 1
              : state.currentQuestionIndex,
        })),

      prevQuestion: () =>
        set((state) => ({
          currentQuestionIndex:
            state.currentQuestionIndex > 0
              ? state.currentQuestionIndex - 1
              : state.currentQuestionIndex,
        })),

      goToQuestion: (index) =>
        set({
          currentQuestionIndex: index,
        }),

      tickTime: () =>
        set((state) => {
          if (!state.activeQuizId || state.isCompleted) {
            return state;
          }
          const nextTime = state.timeLeft - 1;
          if (nextTime <= 0) {
            return {
              timeLeft: 0,
              isCompleted: true,
            };
          }
          return {
            timeLeft: nextTime,
          };
        }),

      resetQuiz: () =>
        set({
          activeQuizId: null,
          answers: {},
          timeLeft: 0,
          currentQuestionIndex: 0,
          isCompleted: false,
        }),

      completeQuiz: () =>
        set({
          isCompleted: true,
        }),
    }),
    {
      name: "quiz-storage",
      storage: createJSONStorage(() => sessionStorage), // Simpan di sessionStorage agar persistent di reload tapi hilang jika tab ditutup
    },
  ),
);
