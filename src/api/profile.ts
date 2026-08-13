import { api } from "./client";
import type { User, UpdateProfileRequest } from "@/types";

export const profileApi = {
  getByUid: (uid: string, token: string) =>
    api.get<User>(`/api/profile/${uid}`, token),

  update: (userId: number, data: UpdateProfileRequest, token: string) =>
    api.put<User>(`/api/profile/${userId}`, data, token),
};
