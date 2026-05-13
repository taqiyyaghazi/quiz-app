import { create } from "zustand";

interface QuizState {
  answers: Record<string, string>; // Maps questionId -> optionId
  timeLeft: number; // in seconds
  currentQuestionIndex: number;
  isCompleted: boolean;
  initQuiz: (durationInMinutes: number) => void;
  setAnswer: (questionId: string, optionId: string) => void;
  nextQuestion: (totalQuestionsCount: number) => void;
  prevQuestion: () => void;
  goToQuestion: (index: number) => void;
  tickTime: () => void;
  resetQuiz: () => void;
}

export const useQuizStore = create<QuizState>((set) => ({
  answers: {},
  timeLeft: 0,
  currentQuestionIndex: 0,
  isCompleted: false,

  initQuiz: (durationInMinutes) =>
    set({
      answers: {},
      timeLeft: durationInMinutes * 60,
      currentQuestionIndex: 0,
      isCompleted: false,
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
      answers: {},
      timeLeft: 0,
      currentQuestionIndex: 0,
      isCompleted: false,
    }),
}));
