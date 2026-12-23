import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, useParams, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { useUserProfile } from "@/context/UserProfileContext";
import { statsApi } from "@/api/stats";
import type { Stats, User, CompletionResult } from "@/types";
import ResultsPage from "./ResultsPage";

vi.mock("@/context/AuthContext", () => ({ useAuth: vi.fn() }));
vi.mock("@/context/UserProfileContext", () => ({ useUserProfile: vi.fn() }));
vi.mock("@/api/stats", () => ({
  statsApi: {
    getLeaderboard: vi.fn(),
    getByUserId: vi.fn(),
    update: vi.fn(),
    complete: vi.fn(),
  },
}));
vi.mock("@/components/ProgressReport", () => ({
  default: ({ currentStats }: { currentStats: Stats }) => (
    <div data-testid="progress-report" data-xp={currentStats.xp} />
  ),
}));
vi.mock("react-router-dom", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react-router-dom")>();
  return { ...actual, useParams: vi.fn(), useLocation: vi.fn() };
});

const baseStats: Stats = {
  id: 3,
  xp: 100,
  gamesPlayed: 1,
  questionsCorrect: 4,
  questionsWrong: 1,
  userId: 7,
};

const completionFor = (
  xpAwarded: number,
  practice = false,
  currentStreak = 1,
): CompletionResult => ({
  xpAwarded,
  practice,
  currentStreak,
  bestStreak: Math.max(currentStreak, 1),
  stats: { ...baseStats, xp: baseStats.xp + xpAwarded },
});

const userProfile: User = {
  id: 7,
  uid: "u1",
  email: "ada@example.com",
  firstName: "Ada",
  lastName: "Lovelace",
  dob: null,
  photo: null,
  createdAt: "2024-01-01",
};

const profileState = {
  userProfile: null as User | null,
  userStats: null as Stats | null,
};
const mockSetUserStats = vi.fn((s: Stats | null) => {
  profileState.userStats = s;
});

function renderPage(state?: { score?: number; totalQuestions?: number }) {
  vi.mocked(useParams).mockReturnValue({ caseFileId: "7" });
  vi.mocked(useLocation).mockReturnValue({ state });
  return render(
    <MemoryRouter>
      <ResultsPage />
    </MemoryRouter>,
  );
}

describe("ResultsPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSetUserStats.mockClear();
    profileState.userProfile = null;
    profileState.userStats = null;

    vi.mocked(useAuth).mockReturnValue({
      user: { uid: "u1" },
      token: "tok",
      loading: false,
    });
    vi.mocked(useUserProfile).mockImplementation(() => ({
      userProfile: profileState.userProfile,
      userStats: profileState.userStats,
      setUserProfile: vi.fn(),
      setUserStats: mockSetUserStats,
    }));
    vi.mocked(statsApi.getByUserId).mockResolvedValue(baseStats);
    vi.mocked(statsApi.complete).mockResolvedValue(completionFor(0));
  });

  it("shows the loading state when there is nothing to display", () => {
    renderPage({});
    expect(screen.getByText("Loading...")).toBeInTheDocument();
    expect(statsApi.getByUserId).not.toHaveBeenCalled();
    expect(statsApi.complete).not.toHaveBeenCalled();
  });

  it("renders the failing message and records a zero-score completion", async () => {
    profileState.userStats = baseStats;
    profileState.userProfile = userProfile;
    renderPage();

    expect(
      await screen.findByText("You got 0 out of 0 questions!"),
    ).toBeInTheDocument();
    expect(screen.getByText("Failing forward!")).toBeInTheDocument();
    expect(screen.getAllByAltText("cat")).toHaveLength(5);
    expect(screen.getByText("You got this!")).toBeInTheDocument();
    expect(screen.getByText(/Total XP Earned:/)).toHaveTextContent(
      "Total XP Earned: 0",
    );
    expect(statsApi.getByUserId).not.toHaveBeenCalled();
    expect(statsApi.complete).toHaveBeenCalledWith(
      { articleId: 7, score: 0, totalQuestions: 0 },
      "tok",
    );
    expect(
      screen.getByRole("link", { name: "New Game" }),
    ).toHaveAttribute("href", "/countries");
  });

  it("renders the encouragement branch for a middle score and skips the update without a profile", async () => {
    profileState.userStats = baseStats;
    renderPage({ score: 2, totalQuestions: 4 });

    expect(
      await screen.findByText("You got 2 out of 4 questions!"),
    ).toBeInTheDocument();
    expect(screen.getByText("You're doing great!")).toBeInTheDocument();
    expect(screen.getAllByAltText("confetti")).toHaveLength(4);
    expect(screen.getByText("No bonus this time!")).toBeInTheDocument();
    expect(screen.getByText(/Total XP Earned:/)).toHaveTextContent(
      "Total XP Earned: 50",
    );
    expect(statsApi.complete).not.toHaveBeenCalled();
  });

  it("skips the stats update when the token is missing", async () => {
    profileState.userStats = baseStats;
    profileState.userProfile = userProfile;
    vi.mocked(useAuth).mockReturnValue({
      user: { uid: "u1" },
      token: null,
      loading: false,
    });
    renderPage({ score: 3, totalQuestions: 4 });

    expect(
      await screen.findByText("You got 3 out of 4 questions!"),
    ).toBeInTheDocument();
    expect(statsApi.complete).not.toHaveBeenCalled();
  });

  it("updates stats for a perfect score and shows the bonus branch", async () => {
    profileState.userStats = baseStats;
    profileState.userProfile = userProfile;
    vi.mocked(statsApi.complete).mockResolvedValue(completionFor(125));
    renderPage({ score: 4, totalQuestions: 4 });

    expect(
      await screen.findByText("Wow you got them all correct!"),
    ).toBeInTheDocument();
    expect(screen.getByText("Great detective work!")).toBeInTheDocument();
    expect(screen.getByText("Bonus XP: 25")).toBeInTheDocument();
    expect(screen.getByText(/Total XP Earned:/)).toHaveTextContent(
      "Total XP Earned: 125",
    );

    expect(statsApi.complete).toHaveBeenCalledWith(
      { articleId: 7, score: 4, totalQuestions: 4 },
      "tok",
    );
    expect(mockSetUserStats).toHaveBeenCalled();
    expect(screen.getByRole("heading", { name: "Case #7" })).toBeInTheDocument();
  });

  it("fetches missing stats and applies a one-correct update", async () => {
    profileState.userProfile = userProfile;
    vi.mocked(statsApi.complete).mockResolvedValue(completionFor(25));
    renderPage({ score: 1, totalQuestions: 4 });

    expect(
      await screen.findByText("You got 1 out of 4 questions!"),
    ).toBeInTheDocument();
    expect(statsApi.getByUserId).toHaveBeenCalledWith(7, "tok");
    expect(mockSetUserStats).toHaveBeenCalled();
    expect(statsApi.complete).toHaveBeenCalledWith(
      { articleId: 7, score: 1, totalQuestions: 4 },
      "tok",
    );
  });

  it("shows a practice banner and no bonus on replays", async () => {
    profileState.userStats = baseStats;
    profileState.userProfile = userProfile;
    vi.mocked(statsApi.complete).mockResolvedValue(completionFor(0, true));
    renderPage({ score: 4, totalQuestions: 4 });

    expect(await screen.findByText(/Practice replay/)).toBeInTheDocument();
    expect(screen.queryByText(/Bonus XP/)).not.toBeInTheDocument();
    expect(screen.getByText(/Total XP Earned:/)).toHaveTextContent(
      "Total XP Earned: 0",
    );
  });

  it("celebrates a multi-day streak after a recorded completion", async () => {
    profileState.userStats = baseStats;
    profileState.userProfile = userProfile;
    vi.mocked(statsApi.complete).mockResolvedValue(completionFor(50, false, 3));
    renderPage({ score: 2, totalQuestions: 4 });

    expect(
      await screen.findByText("🔥 3-day case streak!"),
    ).toBeInTheDocument();
  });

  it("keeps the results visible when recording the completion fails", async () => {
    profileState.userStats = baseStats;
    profileState.userProfile = userProfile;
    vi.mocked(statsApi.complete).mockRejectedValue(new Error("network"));
    renderPage({ score: 2, totalQuestions: 4 });

    expect(
      await screen.findByText("You got 2 out of 4 questions!"),
    ).toBeInTheDocument();
  });
});