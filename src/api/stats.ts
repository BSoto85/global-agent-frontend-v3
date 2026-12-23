import { api } from "./client";
import type {
  Stats,
  LeaderboardEntry,
  UpdateStatsRequest,
  CompleteRequest,
  CompletionResult,
  Streak,
} from "@/types";

export const statsApi = {
  getLeaderboard: (token?: string) => api.get<LeaderboardEntry[]>("/api/stats/leaderboard", token),

  getWeeklyLeaderboard: () => api.get<LeaderboardEntry[]>("/api/stats/leaderboard/weekly"),

  complete: (data: CompleteRequest, token: string) =>
    api.post<CompletionResult>("/api/stats/complete", data, token),

  getStreak: (token: string) => api.get<Streak>("/api/stats/streak", token),

  getByUserId: (userId: number, token: string) =>
    api.get<Stats>(`/api/stats/${userId}`, token),

  update: (userId: number, data: UpdateStatsRequest, token: string) =>
    api.put<Stats>(`/api/stats/${userId}`, data, token),
};
