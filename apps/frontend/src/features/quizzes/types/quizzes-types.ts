export interface Quiz {
  id: string;
  title: string;
  description: string;
  duration: number;
  createdAt: string;
  questionsCount: number;
}

export interface Option {
  id: string;
  content: string;
}

export interface Question {
  id: string;
  content: string;
  category: string;
  pointValue: number;
  options: Option[];
}

export interface QuizDetail {
  id: string;
  title: string;
  description: string;
  duration: number;
  createdAt: string;
  questions: Question[];
}
