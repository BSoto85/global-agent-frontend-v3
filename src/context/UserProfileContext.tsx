import { createContext, useContext, useState, type ReactNode } from "react";
import type { User, Stats } from "@/types";

interface UserProfileContextType {
  userProfile: User | null;
  userStats: Stats | null;
  setUserProfile: (profile: User | null) => void;
  setUserStats: (stats: Stats | null) => void;
}

const UserProfileContext = createContext<UserProfileContextType>({
  userProfile: null,
  userStats: null,
  setUserProfile: () => {},
  setUserStats: () => {},
});

export function useUserProfile() {
  return useContext(UserProfileContext);
}

export function UserProfileProvider({ children }: { children: ReactNode }) {
  const [userProfile, setUserProfile] = useState<User | null>(null);
  const [userStats, setUserStats] = useState<Stats | null>(null);

  return (
    <UserProfileContext.Provider
      value={{ userProfile, userStats, setUserProfile, setUserStats }}
    >
      {children}
    </UserProfileContext.Provider>
  );
}
