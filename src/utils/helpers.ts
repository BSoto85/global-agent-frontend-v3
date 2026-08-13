import { getRank, ranks } from "./ranks";
import type { Stats } from "@/types";

export function calculateAge(dob: string): number {
  const birthDate = new Date(dob);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const birthMonth = birthDate.getMonth();
  const todayMonth = today.getMonth();

  if (
    todayMonth < birthMonth ||
    (todayMonth === birthMonth && today.getDate() < birthDate.getDate())
  ) {
    age--;
  }

  return age;
}

export function calculateXPProgress(stats: Stats | null): number {
  if (!stats) return 0;
  const userRank = getRank(stats.xp);
  const currentRankIndex = ranks.findIndex((rank) => rank.name === userRank);
  const nextRank =
    currentRankIndex + 1 < ranks.length
      ? ranks[currentRankIndex + 1]
      : ranks[currentRankIndex];
  const nextBadgeXP = nextRank.minXp;
  const previousRankXP = ranks[currentRankIndex]?.minXp || 0;
  return (
    ((stats.xp - previousRankXP) / (nextBadgeXP - previousRankXP)) * 100
  );
}

export function shuffleAnswers(answers: string[]): string[] {
  const shuffled = [...answers];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}
