import { render, screen, waitFor } from "@testing-library/react";
import { onAuthStateChanged, type User as FirebaseUser } from "firebase/auth";
import { afterEach, describe, expect, it, vi } from "vitest";
import { authApi } from "@/api/auth";
import { AuthProvider, useAuth } from "./AuthContext";

vi.mock("@/api/auth", () => ({
  authApi: {
    getUserByUid: vi.fn(),
    register: vi.fn(),
  },
}));

const mockOnAuthStateChanged = vi.mocked(onAuthStateChanged);
const mockGetUserByUid = vi.mocked(authApi.getUserByUid);
const mockRegister = vi.mocked(authApi.register);

function firebaseUser(overrides: Partial<FirebaseUser> = {}): FirebaseUser {
  return {
    uid: "u1",
    displayName: "Brenda Soto",
    email: "b@example.com",
    getIdToken: vi.fn(async () => "tok"),
    ...overrides,
  } as unknown as FirebaseUser;
}

function simulateAuthState(user: FirebaseUser | null) {
  mockOnAuthStateChanged.mockImplementation((_auth, callback) => {
    (callback as (u: FirebaseUser | null) => void)(user);
    return () => {};
  });
}

function Consumer() {
  const { user, token, loading } = useAuth();
  return (
    <div>
      <span data-testid="user">{user ? user.uid : "none"}</span>
      <span data-testid="token">{token ?? "none"}</span>
      <span data-testid="loading">{String(loading)}</span>
    </div>
  );
}

const renderProvider = () =>
  render(
    <AuthProvider>
      <Consumer />
    </AuthProvider>,
  );

describe("AuthProvider", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("clears the session and token when signed out", async () => {
    localStorage.setItem("token", "stale");
    simulateAuthState(null);

    renderProvider();

    await waitFor(() =>
      expect(screen.getByTestId("loading")).toHaveTextContent("false"),
    );
    expect(screen.getByTestId("user")).toHaveTextContent("none");
    expect(screen.getByTestId("token")).toHaveTextContent("none");
    expect(localStorage.getItem("token")).toBeNull();
  });

  it("exposes the user and stores the token when a profile exists", async () => {
    simulateAuthState(firebaseUser());
    mockGetUserByUid.mockResolvedValue({ id: 1 } as never);

    renderProvider();

    await waitFor(() =>
      expect(screen.getByTestId("loading")).toHaveTextContent("false"),
    );
    expect(screen.getByTestId("user")).toHaveTextContent("u1");
    expect(screen.getByTestId("token")).toHaveTextContent("tok");
    expect(localStorage.getItem("token")).toBe("tok");
    expect(mockGetUserByUid).toHaveBeenCalledWith("u1", "tok");
    expect(mockRegister).not.toHaveBeenCalled();
  });

  it("creates the backend profile from the display name when missing", async () => {
    simulateAuthState(firebaseUser());
    mockGetUserByUid.mockRejectedValue(new Error("404"));
    mockRegister.mockResolvedValue({ user: { id: 2 } } as never);

    renderProvider();

    await waitFor(() => expect(mockRegister).toHaveBeenCalled());
    expect(mockRegister).toHaveBeenCalledWith({
      uid: "u1",
      email: "b@example.com",
      firstName: "Brenda",
      lastName: "Soto",
    });
    expect(screen.getByTestId("user")).toHaveTextContent("u1");
  });

  it("falls back to the email prefix when there is no display name", async () => {
    simulateAuthState(firebaseUser({ displayName: null }));
    mockGetUserByUid.mockRejectedValue(new Error("404"));
    mockRegister.mockResolvedValue({ user: { id: 2 } } as never);

    renderProvider();

    await waitFor(() => expect(mockRegister).toHaveBeenCalled());
    expect(mockRegister).toHaveBeenCalledWith({
      uid: "u1",
      email: "b@example.com",
      firstName: "b",
      lastName: undefined,
    });
  });

  it("registers with empty names when the user has neither name nor email", async () => {
    simulateAuthState(
      firebaseUser({ displayName: null, email: undefined }),
    );
    mockGetUserByUid.mockRejectedValue(new Error("404"));
    mockRegister.mockResolvedValue({ user: { id: 2 } } as never);

    renderProvider();

    await waitFor(() => expect(mockRegister).toHaveBeenCalled());
    expect(mockRegister).toHaveBeenCalledWith({
      uid: "u1",
      email: "",
      firstName: undefined,
      lastName: undefined,
    });
  });

  it("survives a failed profile registration", async () => {
    const consoleError = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});
    simulateAuthState(firebaseUser());
    mockGetUserByUid.mockRejectedValue(new Error("404"));
    mockRegister.mockRejectedValue(new Error("backend down"));

    renderProvider();

    await waitFor(() =>
      expect(screen.getByTestId("loading")).toHaveTextContent("false"),
    );
    expect(consoleError).toHaveBeenCalled();
    expect(screen.getByTestId("user")).toHaveTextContent("u1");
  });

  it("unsubscribes from auth state on unmount", async () => {
    const unsubscribe = vi.fn();
    mockOnAuthStateChanged.mockImplementation((_auth, callback) => {
      (callback as (u: FirebaseUser | null) => void)(null);
      return unsubscribe;
    });

    const { unmount } = renderProvider();
    unmount();

    expect(unsubscribe).toHaveBeenCalled();
  });
});