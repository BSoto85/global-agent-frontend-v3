import { api } from "./client";
import type { Stats, LeaderboardEntry, UpdateStatsRequest } from "@/types";

export const statsApi = {
  getLeaderboard: (token?: string) => api.get<LeaderboardEntry[]>("/api/stats/leaderboard", token),

  getByUserId: (userId: number, token: string) =>
    api.get<Stats>(`/api/stats/${userId}`, token),

  update: (userId: number, data: UpdateStatsRequest, token: string) =>
    api.put<Stats>(`/api/stats/${userId}`, data, token),
};
