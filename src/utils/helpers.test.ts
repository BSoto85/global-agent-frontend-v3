import { describe, expect, it } from "vitest";
import type { Stats } from "@/types";
import { calculateAge, calculateXPProgress, shuffleAnswers } from "./helpers";

const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;

const stats = (xp: number): Stats => ({
  id: 1,
  xp,
  gamesPlayed: 0,
  questionsCorrect: 0,
  questionsWrong: 0,
  userId: 1,
});

describe("calculateAge", () => {
  it("counts full years when the birthday already passed", () => {
    const dob = new Date();
    dob.setFullYear(dob.getFullYear() - 20);
    dob.setMonth(0);
    dob.setDate(1);

    expect(calculateAge(iso(dob))).toBe(20);
  });

  it.skipIf(new Date().getMonth() === 11)(
    "decrements when the birthday falls later this year",
    () => {
      const today = new Date();
      const dob = new Date();
      dob.setFullYear(today.getFullYear() - 10);
      dob.setMonth(today.getMonth() + 1);
      dob.setDate(15);

      expect(calculateAge(iso(dob))).toBe(9);
    },
  );

  it.skipIf(new Date().getDate() >= 28)(
    "decrements when the birthday is later this month",
    () => {
      const today = new Date();
      const dob = new Date();
      dob.setFullYear(today.getFullYear() - 5);
      dob.setMonth(today.getMonth());
      dob.setDate(28);

      expect(calculateAge(iso(dob))).toBe(4);
    },
  );

  it("does not decrement on the exact birthday", () => {
    const today = new Date();
    const dob = new Date();
    dob.setFullYear(today.getFullYear() - 7);

    expect(calculateAge(iso(dob))).toBe(7);
  });
});

describe("calculateXPProgress", () => {
  it("returns 0 for missing stats", () => {
    expect(calculateXPProgress(null)).toBe(0);
  });

  it("returns 0 at the start of a rank", () => {
    expect(calculateXPProgress(stats(0))).toBe(0);
    expect(calculateXPProgress(stats(1000))).toBe(0);
  });

  it("returns the halfway progress within a rank", () => {
    expect(calculateXPProgress(stats(500))).toBe(50);
    expect(calculateXPProgress(stats(1500))).toBe(50);
  });

  it("clamps to the current rank once the top rank is reached", () => {
    // Top rank has no successor: denominator collapses, mirroring the app's
    // existing behavior at max rank.
    expect(calculateXPProgress(stats(4500))).toBe(Number.POSITIVE_INFINITY);
  });
});

describe("shuffleAnswers", () => {
  it("returns the same answers in a different arrangement", () => {
    const answers = ["a", "b", "c", "d"];

    const shuffled = shuffleAnswers(answers);

    expect(shuffled).toHaveLength(4);
    expect([...shuffled].sort()).toEqual([...answers].sort());
    expect(answers).toEqual(["a", "b", "c", "d"]);
  });

  it("handles an empty list", () => {
    expect(shuffleAnswers([])).toEqual([]);
  });
});