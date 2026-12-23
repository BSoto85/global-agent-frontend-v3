import { describe, expect, it, vi, beforeEach } from "vitest";

const mockGet = vi.fn();
const mockPost = vi.fn();
const mockPut = vi.fn();

vi.mock("./client", () => ({
  api: {
    get: (...args: unknown[]) => mockGet(...args),
    post: (...args: unknown[]) => mockPost(...args),
    put: (...args: unknown[]) => mockPut(...args),
  },
}));

import { authApi } from "./auth";
import { caseFilesApi } from "./caseFiles";
import { countriesApi } from "./countries";
import { profileApi } from "./profile";
import { questionsApi } from "./questions";
import { statsApi } from "./stats";

describe("api modules delegate to the client", () => {
  beforeEach(() => {
    mockGet.mockReset();
    mockPost.mockReset();
    mockPut.mockReset();
  });

  it("authApi.register posts to the register endpoint", async () => {
    const payload = { uid: "u1", email: "a@b.com" };
    mockPost.mockResolvedValue({ user: { id: 1 } });

    const result = await authApi.register(payload as never);

    expect(mockPost).toHaveBeenCalledWith("/api/auth/register", payload);
    expect(result).toEqual({ user: { id: 1 } });
  });

  it("authApi.getUserByUid gets the user endpoint with token", async () => {
    mockGet.mockResolvedValue({ id: 1 });

    await authApi.getUserByUid("u1", "tok");

    expect(mockGet).toHaveBeenCalledWith("/api/auth/user/u1", "tok");
  });

  it("caseFilesApi.getByCountry gets the country endpoint", async () => {
    mockGet.mockResolvedValue([]);

    await caseFilesApi.getByCountry(3);

    expect(mockGet).toHaveBeenCalledWith("/api/case_files/3");
  });

  it("profileApi.getByUid gets the profile endpoint with token", async () => {
    mockGet.mockResolvedValue({ id: 1 });

    await profileApi.getByUid("u1", "tok");

    expect(mockGet).toHaveBeenCalledWith("/api/profile/u1", "tok");
  });

  it("profileApi.update puts the profile endpoint", async () => {
    mockPut.mockResolvedValue({ id: 1 });
    const payload = { firstName: "New" };

    await profileApi.update(2, payload as never, "tok");

    expect(mockPut).toHaveBeenCalledWith("/api/profile/2", payload, "tok");
  });

  it("questionsApi hits the younger endpoint", async () => {
    mockGet.mockResolvedValue([]);

    await questionsApi.getYoungerByCaseFileId(4);

    expect(mockGet).toHaveBeenCalledWith("/api/younger_questions/4");
  });

  it("questionsApi hits the older endpoint", async () => {
    mockGet.mockResolvedValue([]);

    await questionsApi.getOlderByCaseFileId(5);

    expect(mockGet).toHaveBeenCalledWith("/api/older_questions/5");
  });

  it("questionsApi hits the by-article endpoint", async () => {
    mockGet.mockResolvedValue([]);

    await questionsApi.getOlderByArticleId(6);

    expect(mockGet).toHaveBeenCalledWith("/api/older_questions/by-article/6");
  });

  it("countriesApi.getAll gets the countries endpoint", async () => {
    mockGet.mockResolvedValue([]);

    await countriesApi.getAll();

    expect(mockGet).toHaveBeenCalledWith("/api/countries");
  });

  it("statsApi.getLeaderboard passes an optional token", async () => {
    mockGet.mockResolvedValue([]);

    await statsApi.getLeaderboard("tok");
    expect(mockGet).toHaveBeenCalledWith("/api/stats/leaderboard", "tok");

    await statsApi.getLeaderboard();
    expect(mockGet).toHaveBeenCalledWith("/api/stats/leaderboard", undefined);
  });

  it("statsApi.getByUserId gets the user stats endpoint", async () => {
    mockGet.mockResolvedValue({ id: 1 });

    await statsApi.getByUserId(7, "tok");

    expect(mockGet).toHaveBeenCalledWith("/api/stats/7", "tok");
  });

  it("statsApi.update puts the user stats endpoint", async () => {
    mockPut.mockResolvedValue({ id: 1 });
    const payload = { xp: 5 };

    await statsApi.update(7, payload as never, "tok");

    expect(mockPut).toHaveBeenCalledWith("/api/stats/7", payload, "tok");
  });

  it("statsApi.complete posts the case completion", async () => {
    mockPost.mockResolvedValue({ xpAwarded: 125 });
    const payload = { articleId: 7, score: 4, totalQuestions: 4 };

    await statsApi.complete(payload as never, "tok");

    expect(mockPost).toHaveBeenCalledWith(
      "/api/stats/complete",
      payload,
      "tok",
    );
  });

  it("statsApi.getWeeklyLeaderboard gets the public weekly board", async () => {
    mockGet.mockResolvedValue([]);

    await statsApi.getWeeklyLeaderboard();

    expect(mockGet).toHaveBeenCalledWith("/api/stats/leaderboard/weekly");
  });

  it("statsApi.getStreak gets the streak with a token", async () => {
    mockGet.mockResolvedValue({ currentStreak: 3, bestStreak: 5 });

    await statsApi.getStreak("tok");

    expect(mockGet).toHaveBeenCalledWith("/api/stats/streak", "tok");
  });
});