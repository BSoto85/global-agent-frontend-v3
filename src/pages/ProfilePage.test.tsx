import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { MemoryRouter, useNavigate } from "react-router-dom";
import { auth } from "@/config/firebase";
import { useAuth } from "@/context/AuthContext";
import { useUserProfile } from "@/context/UserProfileContext";
import { useApp } from "@/context/AppContext";
import { profileApi } from "@/api/profile";
import { statsApi } from "@/api/stats";
import { toast } from "react-toastify";
import type { Stats, User } from "@/types";
import ProfilePage from "./ProfilePage";

vi.mock("@/config/firebase", () => ({
  auth: { signOut: vi.fn() },
  default: {},
}));
vi.mock("@/context/AuthContext", () => ({ useAuth: vi.fn() }));
vi.mock("@/context/UserProfileContext", () => ({ useUserProfile: vi.fn() }));
vi.mock("@/context/AppContext", () => ({ useApp: vi.fn() }));
vi.mock("@/api/profile", () => ({
  profileApi: { getByUid: vi.fn(), update: vi.fn() },
}));
vi.mock("@/api/stats", () => ({
  statsApi: {
    getLeaderboard: vi.fn(),
    getByUserId: vi.fn(),
    update: vi.fn(),
    getStreak: vi.fn(),
  },
}));
vi.mock("@/components/ProgressReport", () => ({
  default: ({ currentStats }: { currentStats: Stats }) => (
    <div data-testid="progress-report" data-xp={currentStats.xp} />
  ),
}));
vi.mock("@/components/EditProfileModal", () => ({
  default: ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => (
    <div data-testid="edit-profile-modal">
      {isOpen ? "open" : "closed"}
      <button onClick={onClose}>Close edit</button>
    </div>
  ),
}));
vi.mock("@/components/HelpModal", () => ({
  default: ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => (
    <div data-testid="help-modal">
      {isOpen ? "open" : "closed"}
      <button onClick={onClose}>Close help</button>
    </div>
  ),
}));
vi.mock("@fortawesome/react-fontawesome", () => ({
  FontAwesomeIcon: ({ icon }: { icon: { iconName: string } }) => (
    <span data-testid={`icon-${icon.iconName}`} />
  ),
}));
vi.mock("react-toastify", () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}));
vi.mock("react-router-dom", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react-router-dom")>();
  return { ...actual, useNavigate: vi.fn() };
});

const mockNavigate = vi.fn();
const mockToggleHelpModal = vi.fn();

const profile: User = {
  id: 7,
  uid: "u1",
  email: "ada@example.com",
  firstName: "Ada",
  lastName: "Lovelace",
  dob: "1990-01-01",
  photo: "https://photo.example/p.png",
  createdAt: "2024-01-01",
};

const stats: Stats = {
  id: 3,
  xp: 100,
  gamesPlayed: 1,
  questionsCorrect: 4,
  questionsWrong: 1,
  userId: 7,
};

// Minimal stateful stand-in for UserProfileProvider so the page sees profile
// updates the same way it would with the real context.
const profileState = {
  userProfile: null as User | null,
  userStats: null as Stats | null,
};
const mockSetUserProfile = vi.fn((p: User | null) => {
  profileState.userProfile = p;
});
const mockSetUserStats = vi.fn((s: Stats | null) => {
  profileState.userStats = s;
});

function renderPage() {
  return render(
    <MemoryRouter>
      <ProfilePage />
    </MemoryRouter>,
  );
}

function setAuth(user: { uid: string } | null, token: string | null) {
  vi.mocked(useAuth).mockReturnValue({ user, token, loading: false });
}

describe("ProfilePage", () => {
  beforeEach(() => {
    mockNavigate.mockReset();
    mockToggleHelpModal.mockReset();
    mockSetUserProfile.mockClear();
    mockSetUserStats.mockClear();
    profileState.userProfile = null;
    profileState.userStats = null;

    vi.mocked(useNavigate).mockReturnValue(mockNavigate);
    vi.mocked(useApp).mockReturnValue({
      countries: [],
      isHelpModalOpen: false,
      toggleHelpModal: mockToggleHelpModal,
    });
    vi.mocked(useUserProfile).mockImplementation(() => ({
      userProfile: profileState.userProfile,
      userStats: profileState.userStats,
      setUserProfile: mockSetUserProfile,
      setUserStats: mockSetUserStats,
    }));
    vi.mocked(auth.signOut).mockReset();
    vi.mocked(toast.success).mockReset();
    vi.mocked(toast.error).mockReset();
    vi.mocked(statsApi.getStreak).mockResolvedValue({
      currentStreak: 0,
      bestStreak: 0,
    });
  });

  it("stays in the loading state without a user or token", () => {
    setAuth(null, null);
    renderPage();
    expect(screen.getByText("Loading...")).toBeInTheDocument();
    expect(profileApi.getByUid).not.toHaveBeenCalled();
  });

  it("stays in the loading state when the token is missing", () => {
    setAuth({ uid: "u1" }, null);
    renderPage();
    expect(screen.getByText("Loading...")).toBeInTheDocument();
    expect(profileApi.getByUid).not.toHaveBeenCalled();
  });

  it("renders the profile, stats, and formatted details on success", async () => {
    setAuth({ uid: "u1" }, "tok");
    vi.mocked(profileApi.getByUid).mockResolvedValue(profile);
    vi.mocked(statsApi.getByUserId).mockResolvedValue(stats);

    renderPage();

    expect(await screen.findByText("Ada Lovelace")).toBeInTheDocument();
    expect(screen.getByText("ada@example.com")).toBeInTheDocument();
    expect(screen.getByText("DOB: 01/01/1990")).toBeInTheDocument();
    expect(screen.getByAltText("Profile")).toHaveAttribute(
      "src",
      "https://photo.example/p.png",
    );
    expect(screen.getByTestId("progress-report")).toHaveAttribute(
      "data-xp",
      "100",
    );
    expect(profileApi.getByUid).toHaveBeenCalledWith("u1", "tok");
    expect(statsApi.getByUserId).toHaveBeenCalledWith(7, "tok");
  });

  it("falls back to a default photo and placeholder DOB when profile data is empty", async () => {
    setAuth({ uid: "u1" }, "tok");
    vi.mocked(profileApi.getByUid).mockResolvedValue({
      ...profile,
      dob: null,
      photo: null,
    });
    vi.mocked(statsApi.getByUserId).mockResolvedValue(stats);

    renderPage();

    expect(await screen.findByText("DOB: 00/00/0000")).toBeInTheDocument();
    expect(screen.getByAltText("Profile")).toHaveAttribute(
      "src",
      "https://res.cloudinary.com/dnqfg86zq/image/upload/t_Fill300x300/v1722043800/jfqgd8tngquhcbkphbf2.jpg",
    );
  });

  it.each([
    "401 Unauthorized",
    "403 Forbidden",
    "Invalid Token",
    "No token provided",
  ])("redirects to /login when the backend rejects with %s", async (message) => {
    setAuth({ uid: "u1" }, "tok");
    vi.mocked(profileApi.getByUid).mockRejectedValue(new Error(message));

    renderPage();

    await waitFor(() =>
      expect(mockNavigate).toHaveBeenCalledWith("/login"),
    );
    expect(screen.queryByText("Loading...")).not.toBeInTheDocument();
    cleanup();
  });

  it("logs unexpected fetch failures and redirects to /login", async () => {
    const consoleError = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});
    setAuth({ uid: "u1" }, "tok");
    vi.mocked(profileApi.getByUid).mockRejectedValue(new Error());

    renderPage();

    await waitFor(() =>
      expect(consoleError).toHaveBeenCalledWith(
        "Failed to fetch profile or stats:",
        expect.any(Error),
      ),
    );
    expect(mockNavigate).toHaveBeenCalledWith("/login");
  });

  it("redirects to /login when the profile loads but the stats fetch fails", async () => {
    const consoleError = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});
    setAuth({ uid: "u1" }, "tok");
    vi.mocked(profileApi.getByUid).mockResolvedValue(profile);
    vi.mocked(statsApi.getByUserId).mockRejectedValue(new Error("boom"));

    renderPage();

    await waitFor(() =>
      expect(mockNavigate).toHaveBeenCalledWith("/login"),
    );
    expect(consoleError).toHaveBeenCalledWith(
      "Failed to fetch profile or stats:",
      expect.any(Error),
    );
    expect(profileState.userProfile).toEqual(profile);
    expect(profileState.userStats).toBeNull();
  });

  async function renderLoadedProfile() {
    setAuth({ uid: "u1" }, "tok");
    vi.mocked(profileApi.getByUid).mockResolvedValue(profile);
    vi.mocked(statsApi.getByUserId).mockResolvedValue(stats);
    renderPage();
    await screen.findByText("Ada Lovelace");
  }

  it("signs out, clears state, and navigates home on successful logout", async () => {
    localStorage.setItem("token", "tok");
    vi.mocked(auth.signOut).mockResolvedValue(undefined);
    await renderLoadedProfile();

    fireEvent.click(screen.getByTestId("icon-right-from-bracket").closest("button")!);

    await waitFor(() =>
      expect(toast.success).toHaveBeenCalledWith(
        "User logged out successfully!",
        { position: "top-center" },
      ),
    );
    expect(auth.signOut).toHaveBeenCalled();
    expect(localStorage.getItem("token")).toBeNull();
    expect(mockSetUserProfile).toHaveBeenLastCalledWith(null);
    expect(mockSetUserStats).toHaveBeenLastCalledWith(null);
    expect(mockNavigate).toHaveBeenCalledWith("/");
  });

  it("shows an error toast when sign out fails", async () => {
    vi.mocked(auth.signOut).mockRejectedValue(new Error("signOut failed"));
    await renderLoadedProfile();

    fireEvent.click(screen.getByTestId("icon-right-from-bracket").closest("button")!);

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith("signOut failed", {
        position: "bottom-center",
      }),
    );
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  it("wires up the help, edit profile, and investigation buttons", async () => {
    vi.mocked(useApp).mockReturnValue({
      countries: [],
      isHelpModalOpen: true,
      toggleHelpModal: mockToggleHelpModal,
    });
    await renderLoadedProfile();

    expect(screen.getByTestId("help-modal")).toHaveTextContent("open");
    expect(screen.getByTestId("edit-profile-modal")).toHaveTextContent("closed");

    fireEvent.click(screen.getByTestId("icon-circle-question").closest("button")!);
    expect(mockToggleHelpModal).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByTestId("icon-pen").closest("button")!);
    expect(screen.getByTestId("edit-profile-modal")).toHaveTextContent("open");
    fireEvent.click(screen.getByRole("button", { name: "Close edit" }));
    expect(screen.getByTestId("edit-profile-modal")).toHaveTextContent("closed");

    fireEvent.click(
      screen.getByRole("button", { name: "Open New Investigation" }),
    );
    expect(mockNavigate).toHaveBeenCalledWith("/countries");
  });

  it("shows the detective streak returned by the API", async () => {
    vi.mocked(profileApi.getByUid).mockResolvedValue({
      id: 7,
      uid: "u1",
      email: "ada@example.com",
      firstName: "Ada",
      lastName: "Lovelace",
      dob: null,
      photo: null,
      createdAt: "2024-01-01",
    });
    vi.mocked(statsApi.getByUserId).mockResolvedValue({
      id: 3,
      xp: 100,
      gamesPlayed: 1,
      questionsCorrect: 4,
      questionsWrong: 0,
      userId: 7,
    });
    vi.mocked(statsApi.getStreak).mockResolvedValue({
      currentStreak: 3,
      bestStreak: 5,
    });

    render(
      <MemoryRouter>
        <ProfilePage />
      </MemoryRouter>,
    );

    expect(
      await screen.findByText("🔥 Detective streak: 3 days (best: 5)"),
    ).toBeInTheDocument();
  });

  it("uses singular wording for a one-day streak", async () => {
    vi.mocked(profileApi.getByUid).mockResolvedValue({
      id: 7,
      uid: "u1",
      email: "ada@example.com",
      firstName: "Ada",
      lastName: "Lovelace",
      dob: null,
      photo: null,
      createdAt: "2024-01-01",
    });
    vi.mocked(statsApi.getByUserId).mockResolvedValue({
      id: 3,
      xp: 100,
      gamesPlayed: 1,
      questionsCorrect: 4,
      questionsWrong: 0,
      userId: 7,
    });
    vi.mocked(statsApi.getStreak).mockResolvedValue({
      currentStreak: 1,
      bestStreak: 1,
    });

    render(
      <MemoryRouter>
        <ProfilePage />
      </MemoryRouter>,
    );

    expect(
      await screen.findByText("🔥 Detective streak: 1 day (best: 1)"),
    ).toBeInTheDocument();
  });
});