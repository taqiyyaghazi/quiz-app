import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

interface QuizState {
  activeQuizId: string | null;
  answers: Record<string, string>;
  currentQuestionIndex: number;
  isCompleted: boolean;
  initQuiz: (quizId: string) => void;
  setAnswer: (questionId: string, optionId: string) => void;
  nextQuestion: (totalQuestionsCount: number) => void;
  prevQuestion: () => void;
  goToQuestion: (index: number) => void;
  resetQuiz: () => void;
  completeQuiz: () => void;
}

export const useQuizStore = create<QuizState>()(
  persist(
    (set) => ({
      activeQuizId: null,
      answers: {},
      currentQuestionIndex: 0,
      isCompleted: false,
      initQuiz: (quizId) =>
        set((state) => {
          if (state.activeQuizId === quizId) {
            return state;
          }

          return {
            activeQuizId: quizId,
            answers: {},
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


      resetQuiz: () =>
        set({
          activeQuizId: null,
          answers: {},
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
      storage: createJSONStorage(() => sessionStorage),
    },
  ),
);
