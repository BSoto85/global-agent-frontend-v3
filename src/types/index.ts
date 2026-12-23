export interface User {
  id: number;
  uid: string;
  email: string;
  firstName: string;
  lastName: string;
  dob: string | null;
  photo: string | null;
  createdAt: string;
}

export interface Stats {
  id: number;
  xp: number;
  gamesPlayed: number;
  questionsCorrect: number;
  questionsWrong: number;
  userId: number;
}

export interface Country {
  id: number;
  flag: string;
  countryCode: string;
  name: string;
  languageCode: string;
  silhouette: string;
}

export interface CaseFile {
  id: number;
  articleId: number;
  articleContent: string;
  articleTitle: string;
  publishDate: string;
  summaryYoung: string;
  summaryOld: string;
  countryId: number;
  photoUrl: string;
}

export interface Question {
  id: number;
  question: string;
  correctAnswer: string;
  incorrectAnswer1: string;
  incorrectAnswer2: string;
  incorrectAnswer3: string;
}

export interface LeaderboardEntry {
  userId: number;
  firstName: string;
  lastName: string;
  photo: string;
  xp: number;
}

export interface Rank {
  name: string;
  minXp: number;
}

export interface ShuffledQuestion extends Question {
  answers: string[];
}

export interface RegisterRequest {
  uid: string;
  email: string;
  firstName?: string;
  lastName?: string;
  dob?: string;
  photo?: string;
}

export interface UpdateStatsRequest {
  xp?: number;
  gamesPlayed?: number;
  questionsCorrect?: number;
  questionsWrong?: number;
}

export interface UpdateProfileRequest {
  firstName?: string;
  lastName?: string;
  dob?: string;
  photo?: string;
}

export interface CompleteRequest {
  articleId: number;
  score: number;
  totalQuestions: number;
}

export interface CompletionResult {
  xpAwarded: number;
  practice: boolean;
  currentStreak: number;
  bestStreak: number;
  stats: Stats;
}

export interface Streak {
  currentStreak: number;
  bestStreak: number;
}
