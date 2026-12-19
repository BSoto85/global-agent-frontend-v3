import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from "firebase/auth";
import { MemoryRouter } from "react-router-dom";
import { toast } from "react-toastify";
import { authApi } from "@/api/auth";
import Register from "./Register";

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

function renderRegister() {
  return render(
    <MemoryRouter>
      <Register />
    </MemoryRouter>,
  );
}

function fillValidForm(container: HTMLElement) {
  fireEvent.change(screen.getByPlaceholderText(/first name/i), {
    target: { value: "Hercule" },
  });
  fireEvent.change(screen.getByPlaceholderText(/last name/i), {
    target: { value: "Poirot" },
  });
  fireEvent.change(screen.getByPlaceholderText(/enter email/i), {
    target: { value: "poirot@belgique.be" },
  });
  fireEvent.change(screen.getByPlaceholderText(/enter password/i), {
    target: { value: "little-orders" },
  });
  fireEvent.change(container.querySelector("#dob")!, {
    target: { value: "1890-01-01" },
  });
}

describe("Register", () => {
  beforeEach(() => {
    mockNavigate.mockReset();
    vi.mocked(createUserWithEmailAndPassword).mockReset();
    vi.mocked(signInWithEmailAndPassword).mockReset();
    vi.mocked(authApi.register).mockReset();
    vi.mocked(toast.success).mockReset();
    vi.mocked(toast.error).mockReset();
  });

  it("renders all form fields and the login link", () => {
    const { container } = renderRegister();
    expect(screen.getByRole("heading", { name: /sign up/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /^login$/i })).toHaveAttribute(
      "href",
      "/login",
    );
    expect(screen.getByPlaceholderText(/first name/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/last name/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/enter email/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/enter password/i)).toBeInTheDocument();
    expect(container.querySelector("#dob")).toBeInTheDocument();
  });

  it("updates every field through the shared change handler", () => {
    const { container } = renderRegister();
    const firstName = screen.getByPlaceholderText(/first name/i);
    const lastName = screen.getByPlaceholderText(/last name/i);
    const email = screen.getByPlaceholderText(/enter email/i);
    const password = screen.getByPlaceholderText(/enter password/i);
    const dob = container.querySelector<HTMLInputElement>("#dob")!;

    fireEvent.change(firstName, { target: { value: "Hercule" } });
    fireEvent.change(lastName, { target: { value: "Poirot" } });
    fireEvent.change(email, { target: { value: "poirot@belgique.be" } });
    fireEvent.change(password, { target: { value: "little-orders" } });
    fireEvent.change(dob, { target: { value: "1890-01-01" } });

    expect(firstName).toHaveValue("Hercule");
    expect(lastName).toHaveValue("Poirot");
    expect(email).toHaveValue("poirot@belgique.be");
    expect(password).toHaveValue("little-orders");
    expect(dob).toHaveValue("1890-01-01");
  });

  it("creates the account, registers with the API and navigates on success", async () => {
    const { container } = renderRegister();
    const getIdToken = vi.fn().mockResolvedValue("new-firebase-token");
    vi.mocked(createUserWithEmailAndPassword).mockResolvedValue({
      user: { uid: "new-user", getIdToken },
    } as never);
    vi.mocked(authApi.register).mockResolvedValue({
      user: {} as never,
    });
    vi.mocked(signInWithEmailAndPassword).mockResolvedValue({} as never);

    fireEvent.change(screen.getByPlaceholderText(/first name/i), {
      target: { value: "Hercule" },
    });
    fireEvent.change(screen.getByPlaceholderText(/last name/i), {
      target: { value: "Poirot" },
    });
    fireEvent.change(screen.getByPlaceholderText(/enter email/i), {
      target: { value: "poirot@belgique.be" },
    });
    fireEvent.change(screen.getByPlaceholderText(/enter password/i), {
      target: { value: "little-orders" },
    });
    fireEvent.change(container.querySelector("#dob")!, {
      target: { value: "1890-01-01" },
    });
    fireEvent.click(screen.getByRole("button", { name: /sign up/i }));

    expect(createUserWithEmailAndPassword).toHaveBeenCalledWith(
      expect.anything(),
      "poirot@belgique.be",
      "little-orders",
    );
    await waitFor(() =>
      expect(toast.success).toHaveBeenCalledWith(
        "User Registered Successfully!!",
        { position: "top-center" },
      ),
    );
    expect(localStorage.getItem("token")).toBe("new-firebase-token");
    expect(authApi.register).toHaveBeenCalledWith({
      uid: "new-user",
      email: "poirot@belgique.be",
      firstName: "Hercule",
      lastName: "Poirot",
      dob: "1890-01-01",
      photo: null,
    });
    expect(signInWithEmailAndPassword).toHaveBeenCalledWith(
      expect.anything(),
      "poirot@belgique.be",
      "little-orders",
    );
    expect(mockNavigate).toHaveBeenCalledWith("/");
    expect(toast.error).not.toHaveBeenCalled();
  });

  it("toasts the error message when account creation fails", async () => {
    const { container } = renderRegister();
    vi.mocked(createUserWithEmailAndPassword).mockRejectedValue(
      new Error("Email already in use"),
    );

    fillValidForm(container);
    fireEvent.click(screen.getByRole("button", { name: /sign up/i }));

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith("Email already in use", {
        position: "bottom-center",
      }),
    );
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  it("toasts the error message when the backend register call fails", async () => {
    const { container } = renderRegister();
    vi.mocked(createUserWithEmailAndPassword).mockResolvedValue({
      user: { uid: "new-user", getIdToken: vi.fn().mockResolvedValue("tok") },
    } as never);
    vi.mocked(authApi.register).mockRejectedValue(new Error("Backend down"));

    fillValidForm(container);
    fireEvent.click(screen.getByRole("button", { name: /sign up/i }));

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith("Backend down", {
        position: "bottom-center",
      }),
    );
    expect(mockNavigate).not.toHaveBeenCalled();
  });
});
