import { describe, expect, it } from "vitest";
import { getNextRankXP, getRank, ranks } from "./ranks";

describe("getRank", () => {
  it("returns Rookie Detective for zero XP", () => {
    expect(getRank(0)).toBe("Rookie Detective");
  });

  it("returns Rookie Detective just below the next threshold", () => {
    expect(getRank(999)).toBe("Rookie Detective");
  });

  it("matches each rank at its exact threshold", () => {
    expect(getRank(1000)).toBe("Junior Investigator");
    expect(getRank(2000)).toBe("Gumshoe");
    expect(getRank(3000)).toBe("Chief Detective");
    expect(getRank(4000)).toBe("Master Sleuth");
  });

  it("returns Unranked for negative XP", () => {
    expect(getRank(-1)).toBe("Unranked");
  });
});

describe("getNextRankXP", () => {
  it("returns the next rank threshold", () => {
    expect(getNextRankXP(0)).toBe(1000);
    expect(getNextRankXP(1500)).toBe(2000);
  });

  it("returns the top threshold once max rank is reached", () => {
    expect(getNextRankXP(5000)).toBe(ranks[ranks.length - 1].minXp);
  });
});

describe("ranks", () => {
  it("is ordered by ascending XP with Rookie first", () => {
    expect(ranks[0]).toEqual({ name: "Rookie Detective", minXp: 0 });
    for (let i = 1; i < ranks.length; i++) {
      expect(ranks[i].minXp).toBeGreaterThan(ranks[i - 1].minXp);
    }
  });
});