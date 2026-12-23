import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { useUserProfile } from "@/context/UserProfileContext";
import { statsApi } from "@/api/stats";
import type { LeaderboardEntry, User } from "@/types";
import LeaderboardPage from "./LeaderboardPage";

vi.mock("@/context/AuthContext", () => ({ useAuth: vi.fn() }));
vi.mock("@/context/UserProfileContext", () => ({ useUserProfile: vi.fn() }));
vi.mock("@/api/stats", () => ({
  statsApi: {
    getLeaderboard: vi.fn(),
    getWeeklyLeaderboard: vi.fn(),
    getByUserId: vi.fn(),
    update: vi.fn(),
  },
}));
vi.mock("react-router-dom", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react-router-dom")>();
  return { ...actual, useNavigate: vi.fn() };
});

const mockNavigate = vi.fn();

const entries: LeaderboardEntry[] = [
  { userId: 1, firstName: "Alice", lastName: "Smith", photo: "", xp: 500 },
  { userId: 2, firstName: "Bob", lastName: "", photo: "", xp: 300 },
  { userId: 3, firstName: "Cara", lastName: "Jones", photo: "", xp: 100 },
  { userId: 4, firstName: "Dan", lastName: "", photo: "", xp: 50 },
];

function makeProfile(id: number): User {
  return {
    id,
    uid: `uid-${id}`,
    email: `user${id}@example.com`,
    firstName: `First${id}`,
    lastName: `Last${id}`,
    dob: null,
    photo: null,
    createdAt: "2024-01-01",
  };
}

function renderPage() {
  return render(
    <MemoryRouter>
      <LeaderboardPage />
    </MemoryRouter>,
  );
}

function rowFor(userId: number): HTMLTableRowElement {
  const rows = screen.getAllByRole("row");
  return rows.find(
    (row) => row.querySelector("td:last-child")?.textContent === String(
      entries.find((e) => e.userId === userId)?.xp,
    ),
  )!;
}

describe("LeaderboardPage", () => {
  beforeEach(() => {
    mockNavigate.mockReset();
    vi.mocked(useNavigate).mockReturnValue(mockNavigate);
    vi.mocked(useAuth).mockReturnValue({
      user: { uid: "u1" },
      token: "tok",
      loading: false,
    });
    vi.mocked(useUserProfile).mockReturnValue({
      userProfile: null,
      userStats: null,
      setUserProfile: vi.fn(),
      setUserStats: vi.fn(),
    });
    vi.mocked(statsApi.getLeaderboard).mockResolvedValue(entries);
    vi.mocked(statsApi.getWeeklyLeaderboard).mockResolvedValue(entries);
  });

  it("renders medals, ranks, and names for every entry without a profile", async () => {
    renderPage();

    await waitFor(() => expect(screen.getAllByRole("row")).toHaveLength(5));

    const cells = (userId: number) =>
      Array.from(rowFor(userId).querySelectorAll("td")).map((td) =>
        td.textContent?.trim(),
      );

    expect(cells(1)).toEqual(["\u{1F947}", "Alice S.", "500"]);
    expect(cells(2)).toEqual(["\u{1F948}", "Bob", "300"]);
    expect(cells(3)).toEqual(["\u{1F949}", "Cara J.", "100"]);
    expect(cells(4)).toEqual(["4", "Dan", "50"]);

    expect(rowFor(1)).not.toHaveClass("bg-gold/30");
    expect(screen.getByText("Let's solve some cases!")).toBeInTheDocument();
  });

  it("navigates to /login from the investigation button when no profile exists", async () => {
    renderPage();
    await waitFor(() => expect(screen.getAllByRole("row")).toHaveLength(5));

    fireEvent.click(
      screen.getByRole("button", { name: "OPEN NEW INVESTIGATION" }),
    );
    expect(mockNavigate).toHaveBeenCalledWith("/login");
  });

  it("highlights the signed-in user and shows the XP gap when ranked above them", async () => {
    vi.mocked(useUserProfile).mockReturnValue({
      userProfile: makeProfile(2),
      userStats: null,
      setUserProfile: vi.fn(),
      setUserStats: vi.fn(),
    });

    renderPage();

    await waitFor(() =>
      expect(screen.getByText("225")).toBeInTheDocument(),
    );

    expect(screen.getByText("Bob")).toBeInTheDocument();
    expect(screen.getByText("Alice")).toBeInTheDocument();
    expect(rowFor(2)).toHaveClass("bg-gold/30");
    expect(rowFor(1)).not.toHaveClass("bg-gold/30");

    fireEvent.click(
      screen.getByRole("button", { name: "OPEN NEW INVESTIGATION" }),
    );
    expect(mockNavigate).toHaveBeenCalledWith("/countries");
  });

  it("celebrates the top rank when the signed-in user is first", async () => {
    vi.mocked(useUserProfile).mockReturnValue({
      userProfile: makeProfile(1),
      userStats: null,
      setUserProfile: vi.fn(),
      setUserStats: vi.fn(),
    });

    renderPage();

    expect(await screen.findByText("#1!")).toBeInTheDocument();
    expect(
      screen.getByText(/Let's keep it that way!/),
    ).toBeInTheDocument();
    expect(screen.queryByText(/XP away/)).not.toBeInTheDocument();
    expect(rowFor(1)).toHaveClass("bg-gold/30");
  });

  it("shows a join message when the signed-in user is not on the board", async () => {
    vi.mocked(useUserProfile).mockReturnValue({
      userProfile: makeProfile(99),
      userStats: null,
      setUserProfile: vi.fn(),
      setUserStats: vi.fn(),
    });

    renderPage();

    await waitFor(() => expect(screen.getAllByRole("row")).toHaveLength(5));

    expect(
      screen.getByText(/not on the leaderboard yet/),
    ).toBeInTheDocument();
    expect(screen.queryByText("#1!")).not.toBeInTheDocument();
    expect(screen.queryByText(/XP away/)).not.toBeInTheDocument();
  });

  it("defaults to the weekly board and can switch to all time", async () => {
    renderPage();

    await waitFor(() => expect(screen.getAllByRole("row")).toHaveLength(5));
    expect(statsApi.getWeeklyLeaderboard).toHaveBeenCalled();
    expect(statsApi.getLeaderboard).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "All Time" }));
    await waitFor(() => expect(statsApi.getLeaderboard).toHaveBeenCalled());

    const weeklyCallsBefore = vi.mocked(statsApi.getWeeklyLeaderboard).mock
      .calls.length;
    fireEvent.click(screen.getByRole("button", { name: "This Week" }));
    await waitFor(() =>
      expect(statsApi.getWeeklyLeaderboard).toHaveBeenCalledTimes(
        weeklyCallsBefore + 1,
      ),
    );
  });
});