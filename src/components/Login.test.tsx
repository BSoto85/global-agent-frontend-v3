import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { signInWithEmailAndPassword } from "firebase/auth";
import { MemoryRouter } from "react-router-dom";
import { toast } from "react-toastify";
import Login from "./Login";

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

function renderLogin() {
  return render(
    <MemoryRouter>
      <Login />
    </MemoryRouter>,
  );
}

describe("Login", () => {
  beforeEach(() => {
    mockNavigate.mockReset();
    vi.mocked(signInWithEmailAndPassword).mockReset();
    vi.mocked(toast.success).mockReset();
    vi.mocked(toast.error).mockReset();
  });

  it("renders the form, register link and google sign-in", () => {
    renderLogin();
    expect(screen.getByRole("heading", { name: /login/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /register here/i })).toHaveAttribute(
      "href",
      "/register",
    );
    expect(screen.getByPlaceholderText(/enter email/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/enter password/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /submit/i })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /sign in with google/i }),
    ).toBeInTheDocument();
  });

  it("updates the email and password fields as the user types", () => {
    renderLogin();
    const email = screen.getByPlaceholderText(/enter email/i);
    const password = screen.getByPlaceholderText(/enter password/i);

    fireEvent.change(email, { target: { value: "detective@global.com" } });
    fireEvent.change(password, { target: { value: "s3cret" } });

    expect(email).toHaveValue("detective@global.com");
    expect(password).toHaveValue("s3cret");
  });

  it("signs in, stores the token, toasts and navigates on success", async () => {
    const getIdToken = vi.fn().mockResolvedValue("firebase-token");
    vi.mocked(signInWithEmailAndPassword).mockResolvedValue({
      user: { uid: "user-1", getIdToken },
    } as never);

    renderLogin();
    fireEvent.change(screen.getByPlaceholderText(/enter email/i), {
      target: { value: "detective@global.com" },
    });
    fireEvent.change(screen.getByPlaceholderText(/enter password/i), {
      target: { value: "s3cret" },
    });
    fireEvent.click(screen.getByRole("button", { name: /submit/i }));

    expect(signInWithEmailAndPassword).toHaveBeenCalledWith(
      expect.anything(),
      "detective@global.com",
      "s3cret",
    );
    await waitFor(() =>
      expect(toast.success).toHaveBeenCalledWith(
        "User logged in Successfully",
        { position: "top-center" },
      ),
    );
    expect(localStorage.getItem("token")).toBe("firebase-token");
    expect(mockNavigate).toHaveBeenCalledWith("/profile/user-1");
    expect(toast.error).not.toHaveBeenCalled();
  });

  it("toasts the error message when sign-in fails", async () => {
    vi.mocked(signInWithEmailAndPassword).mockRejectedValue(
      new Error("Invalid credentials"),
    );

    renderLogin();
    fireEvent.change(screen.getByPlaceholderText(/enter email/i), {
      target: { value: "detective@global.com" },
    });
    fireEvent.change(screen.getByPlaceholderText(/enter password/i), {
      target: { value: "s3cret" },
    });
    fireEvent.click(screen.getByRole("button", { name: /submit/i }));

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith("Invalid credentials", {
        position: "bottom-center",
      }),
    );
    expect(localStorage.getItem("token")).toBeNull();
    expect(mockNavigate).not.toHaveBeenCalled();
  });
});
