import { api } from "./client";
import type { User, RegisterRequest } from "@/types";

export const authApi = {
  register: (data: RegisterRequest) =>
    api.post<{ user: User }>("/api/auth/register", data),

  getUserByUid: (uid: string, token: string) =>
    api.get<User>(`/api/auth/user/${uid}`, token),
};
