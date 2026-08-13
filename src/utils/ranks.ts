import type { Rank } from "@/types";

export const ranks: Rank[] = [
  { name: "Rookie Detective", minXp: 0 },
  { name: "Junior Investigator", minXp: 1000 },
  { name: "Gumshoe", minXp: 2000 },
  { name: "Chief Detective", minXp: 3000 },
  { name: "Master Sleuth", minXp: 4000 },
];

export function getRank(xp: number): string {
  for (let i = ranks.length - 1; i >= 0; i--) {
    if (xp >= ranks[i].minXp) {
      return ranks[i].name;
    }
  }
  return "Unranked";
}

export function getNextRankXP(xp: number): number {
  for (let i = 0; i < ranks.length; i++) {
    if (xp < ranks[i].minXp) {
      return ranks[i].minXp;
    }
  }
  return ranks[ranks.length - 1].minXp;
}
