import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { signInWithPopup } from "firebase/auth";
import { MemoryRouter } from "react-router-dom";
import { toast } from "react-toastify";
import { authApi } from "@/api/auth";
import SignInWithGoogle from "./SignInWithGoogle";

const mockNavigate = vi.fn();
vi.mock("react-router-dom", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react-router-dom")>();
  return { ...actual, useNavigate: () => mockNavigate };
});
vi.mock("@/api/auth", () => ({
  authApi: { register: vi.fn(), getUserByUid: vi.fn() },
}));
vi.mock("react-toastify", () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}));

function renderButton() {
  return render(
    <MemoryRouter>
      <SignInWithGoogle />
    </MemoryRouter>,
  );
}

function clickGoogleButton() {
  fireEvent.click(screen.getByRole("button", { name: /sign in with google/i }));
}

describe("SignInWithGoogle", () => {
  beforeEach(() => {
    mockNavigate.mockReset();
    vi.mocked(signInWithPopup).mockReset();
    vi.mocked(authApi.getUserByUid).mockReset();
    vi.mocked(authApi.register).mockReset();
    vi.mocked(toast.error).mockReset();
  });

  it("renders the google sign-in button", () => {
    renderButton();
    expect(
      screen.getByRole("button", { name: /sign in with google/i }),
    ).toBeInTheDocument();
  });

  it("stores the token and navigates when the user already has a profile", async () => {
    vi.mocked(signInWithPopup).mockResolvedValue({
      user: {
        uid: "g-1",
        email: "ada@lovelace.dev",
        displayName: "Ada Lovelace",
        getIdToken: vi.fn().mockResolvedValue("google-token"),
      },
    } as never);
    vi.mocked(authApi.getUserByUid).mockResolvedValue({} as never);

    renderButton();
    clickGoogleButton();

    await waitFor(() =>
      expect(authApi.getUserByUid).toHaveBeenCalledWith("g-1", "google-token"),
    );
    expect(localStorage.getItem("token")).toBe("google-token");
    expect(authApi.register).not.toHaveBeenCalled();
    expect(mockNavigate).toHaveBeenCalledWith("/profile/g-1");
    expect(toast.error).not.toHaveBeenCalled();
  });

  it("registers a new profile when the backend has no user for the uid", async () => {
    vi.mocked(signInWithPopup).mockResolvedValue({
      user: {
        uid: "g-2",
        email: "alan@turing.org",
        displayName: "Alan Turing",
        getIdToken: vi.fn().mockResolvedValue("google-token-2"),
      },
    } as never);
    vi.mocked(authApi.getUserByUid).mockRejectedValue(new Error("not found"));
    vi.mocked(authApi.register).mockResolvedValue({ user: {} as never });

    renderButton();
    clickGoogleButton();

    await waitFor(() =>
      expect(authApi.register).toHaveBeenCalledWith({
        uid: "g-2",
        email: "alan@turing.org",
        firstName: "Alan",
        lastName: "Turing",
      }),
    );
    expect(mockNavigate).toHaveBeenCalledWith("/profile/g-2");
  });

  it("falls back to empty strings when email and displayName are missing", async () => {
    vi.mocked(signInWithPopup).mockResolvedValue({
      user: {
        uid: "g-3",
        email: null,
        displayName: null,
        getIdToken: vi.fn().mockResolvedValue("google-token-3"),
      },
    } as never);
    vi.mocked(authApi.getUserByUid).mockRejectedValue(new Error("not found"));
    vi.mocked(authApi.register).mockResolvedValue({ user: {} as never });

    renderButton();
    clickGoogleButton();

    await waitFor(() =>
      expect(authApi.register).toHaveBeenCalledWith({
        uid: "g-3",
        email: "",
        firstName: undefined,
        lastName: undefined,
      }),
    );
    expect(mockNavigate).toHaveBeenCalledWith("/profile/g-3");
  });

  it("recovers when losing a concurrent registration race", async () => {
    vi.mocked(signInWithPopup).mockResolvedValue({
      user: {
        uid: "g-4",
        email: "grace@hopper.net",
        displayName: "Grace Hopper",
        getIdToken: vi.fn().mockResolvedValue("google-token-4"),
      },
    } as never);
    vi.mocked(authApi.getUserByUid)
      .mockRejectedValueOnce(new Error("not found"))
      .mockResolvedValue({} as never);
    vi.mocked(authApi.register).mockRejectedValue(new Error("duplicate uid"));

    renderButton();
    clickGoogleButton();

    await waitFor(() =>
      expect(authApi.getUserByUid).toHaveBeenCalledTimes(2),
    );
    expect(mockNavigate).toHaveBeenCalledWith("/profile/g-4");
    expect(toast.error).not.toHaveBeenCalled();
  });

  it("clears the token and toasts when the popup sign-in fails", async () => {
    localStorage.setItem("token", "stale-token");
    vi.mocked(signInWithPopup).mockRejectedValue(new Error("popup blocked"));

    renderButton();
    clickGoogleButton();

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith("popup blocked", {
        position: "bottom-center",
      }),
    );
    expect(localStorage.getItem("token")).toBeNull();
    expect(mockNavigate).not.toHaveBeenCalled();
  });
});
