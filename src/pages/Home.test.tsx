import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { useUserProfile } from "@/context/UserProfileContext";
import { profileApi } from "@/api/profile";
import Home from "./Home";

vi.mock("@/context/AuthContext", () => ({ useAuth: vi.fn() }));
vi.mock("@/context/UserProfileContext", () => ({ useUserProfile: vi.fn() }));
vi.mock("@/api/profile", () => ({ profileApi: { update: vi.fn() } }));
vi.mock("react-router-dom", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react-router-dom")>();
  return { ...actual, useNavigate: vi.fn() };
});

const mockNavigate = vi.fn();
const mockSetUserProfile = vi.fn();

const signedInProfile = {
  id: 7,
  uid: "u1",
  email: "ada@example.com",
  firstName: "Ada",
  lastName: "Lovelace",
  dob: null,
  photo: null,
  createdAt: "2024-01-01",
};

function renderHome() {
  return render(
    <MemoryRouter>
      <Home />
    </MemoryRouter>,
  );
}

describe("Home", () => {
  beforeEach(() => {
    mockNavigate.mockReset();
    vi.mocked(useNavigate).mockReturnValue(mockNavigate);
    vi.mocked(useAuth).mockReturnValue({
      user: null,
      token: null,
      loading: false,
    });
    vi.mocked(useUserProfile).mockReturnValue({
      userProfile: null,
      userStats: null,
      setUserProfile: mockSetUserProfile,
      setUserStats: vi.fn(),
    });
    vi.clearAllMocks();
    vi.mocked(useNavigate).mockReturnValue(mockNavigate);
  });

  it("renders the welcome copy and detective image", () => {
    renderHome();
    expect(
      screen.getByText(/current events become your next big case/i),
    ).toBeInTheDocument();
    expect(
      screen.getByAltText("Detective looking through case board"),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "START INVESTIGATING!" }),
    ).toBeInTheDocument();
  });

  it("navigates to /login when the visitor is not signed in", () => {
    renderHome();
    fireEvent.click(screen.getByRole("button", { name: "START INVESTIGATING!" }));
    expect(mockNavigate).toHaveBeenCalledWith("/login");
  });

  it("navigates to /countries when the visitor is signed in", () => {
    vi.mocked(useAuth).mockReturnValue({
      user: { uid: "u1" },
      token: "tok",
      loading: false,
    });
    renderHome();
    fireEvent.click(screen.getByRole("button", { name: "START INVESTIGATING!" }));
    expect(mockNavigate).toHaveBeenCalledWith("/countries");
  });

  function renderSignedInWithoutBirthday() {
    vi.mocked(useAuth).mockReturnValue({
      user: { uid: "u1" },
      token: "tok",
      loading: false,
    });
    vi.mocked(useUserProfile).mockReturnValue({
      userProfile: signedInProfile,
      userStats: null,
      setUserProfile: mockSetUserProfile,
      setUserStats: vi.fn(),
    });
    return renderHome();
  }

  it("asks a signed-in detective for their birthday", () => {
    renderSignedInWithoutBirthday();

    expect(screen.getByText(/Tell us your birthday/)).toBeInTheDocument();
    expect(screen.getByLabelText("Date of birth")).toBeInTheDocument();
  });

  it("saves the birthday and refreshes the profile", async () => {
    renderSignedInWithoutBirthday();
    const updated = { ...signedInProfile, dob: "2010-05-15" };
    vi.mocked(profileApi.update).mockResolvedValue(updated);

    fireEvent.change(screen.getByLabelText("Date of birth"), {
      target: { value: "2010-05-15" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    await waitFor(() =>
      expect(profileApi.update).toHaveBeenCalledWith(
        7,
        { dob: "2010-05-15" },
        "tok",
      ),
    );
    expect(mockSetUserProfile).toHaveBeenCalledWith(updated);
  });

  it("shows an error when the birthday cannot be saved", async () => {
    renderSignedInWithoutBirthday();
    vi.mocked(profileApi.update).mockRejectedValue(new Error("offline"));

    fireEvent.change(screen.getByLabelText("Date of birth"), {
      target: { value: "2010-05-15" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    expect(
      await screen.findByText(/Could not save your birthday/),
    ).toBeInTheDocument();
  });

  it("does not save when no date was entered", () => {
    renderSignedInWithoutBirthday();

    fireEvent.submit(document.querySelector("form")!);

    expect(profileApi.update).not.toHaveBeenCalled();
  });

  it("hides the prompt once a birthday is set", () => {
    vi.mocked(useAuth).mockReturnValue({
      user: { uid: "u1" },
      token: "tok",
      loading: false,
    });
    vi.mocked(useUserProfile).mockReturnValue({
      userProfile: { ...signedInProfile, dob: "2010-05-15" },
      userStats: null,
      setUserProfile: mockSetUserProfile,
      setUserStats: vi.fn(),
    });

    renderHome();

    expect(screen.queryByLabelText("Date of birth")).not.toBeInTheDocument();
  });
});