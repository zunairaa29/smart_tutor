/**
 * api.ts
 * -------
 * Thin axios wrapper around the FastAPI backend.
 * Token is stored in localStorage and attached to every request automatically.
 */

import axios from "axios";

const BASE_URL = "/api";

export const http = axios.create({ baseURL: BASE_URL });

// Attach JWT on every request if present
http.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// On 401, clear local auth state so the app redirects to login
http.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("username");
      window.location.href = "/login";
    }
    return Promise.reject(err);
  },
);

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------

export interface AuthResponse {
  token: string;
  username: string;
}

export const authApi = {
  signup: (username: string, password: string) =>
    http.post<AuthResponse>("/auth/signup", { username, password }),

  login: (username: string, password: string) =>
    http.post<AuthResponse>("/auth/login", { username, password }),

  me: () => http.get<{ username: string; id: string }>("/auth/me"),
};

// ---------------------------------------------------------------------------
// Courses
// ---------------------------------------------------------------------------

export interface CourseInfo {
  id: string;
  name: string;
  total_modules: number;
  passed_modules: number;
  progress_pct: number;
}

export interface ModuleProgress {
  id: number;
  title: string;
  passed: boolean;
  last_score: number | null;
  attempts: number;
}

export interface CourseProgress {
  course_id: string;
  modules: ModuleProgress[];
}

export const coursesApi = {
  list: () => http.get<CourseInfo[]>("/courses"),
  progress: (courseId: string) =>
    http.get<CourseProgress>(`/courses/${courseId}/progress`),
};

// ---------------------------------------------------------------------------
// Modules
// ---------------------------------------------------------------------------

export interface TeachResponse {
  module_id: number;
  title: string;
  content: string;
  objectives: string[];
}

export interface GradeResult {
  verdict: "correct" | "partially_correct" | "incorrect";
  feedback: string;
  score: number;
}

export interface QuizQuestion {
  q: string;
}

export interface QuizResponse {
  module_id: number;
  questions: QuizQuestion[];
  reference_answers: string[];
}

export interface QuizResult {
  q: string;
  answer: string;
  learner_answer: string;
  verdict: string;
  feedback: string;
  score: number;
}

export interface CompleteResponse {
  score: number;
  score_pct: number;
  passed: boolean;
  summary: string;
  pass_threshold: number;
}

export const modulesApi = {
  teach: (courseId: string, moduleId: number) =>
    http.post<TeachResponse>(`/modules/${courseId}/${moduleId}/teach`),

  ask: (courseId: string, moduleId: number, question: string) =>
    http.post<{ answer: string }>(`/modules/${courseId}/${moduleId}/ask`, { question }),

  quiz: (courseId: string, moduleId: number) =>
    http.get<QuizResponse>(`/modules/${courseId}/${moduleId}/quiz`),

  grade: (
    courseId: string,
    moduleId: number,
    question: string,
    reference_answer: string,
    learner_answer: string,
  ) =>
    http.post<GradeResult>(`/modules/${courseId}/${moduleId}/grade`, {
      question,
      reference_answer,
      learner_answer,
    }),

  complete: (courseId: string, moduleId: number, quiz_results: QuizResult[]) =>
    http.post<CompleteResponse>(`/modules/${courseId}/${moduleId}/complete`, {
      quiz_results,
    }),
};
