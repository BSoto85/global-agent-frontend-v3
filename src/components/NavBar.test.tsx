import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { auth } from "@/config/firebase";
import { useAuth } from "@/context/AuthContext";
import NavBar from "./NavBar";

vi.mock("@/context/AuthContext", () => ({ useAuth: vi.fn() }));
vi.mock("@/config/firebase", () => ({
  auth: { signOut: vi.fn() },
  default: { name: "test-app" },
}));

const mockNavigate = vi.fn();
vi.mock("react-router-dom", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react-router-dom")>();
  return { ...actual, useNavigate: () => mockNavigate };
});

function renderNavBar() {
  return render(
    <MemoryRouter>
      <NavBar />
    </MemoryRouter>,
  );
}

const sidebar = () =>
  screen.getByRole("heading", { name: /menu/i }).closest("div.fixed");

const overlay = () => document.querySelector("div.fixed.inset-0");

describe("NavBar", () => {
  beforeEach(() => {
    mockNavigate.mockReset();
    vi.mocked(auth.signOut).mockReset();
    vi.mocked(useAuth).mockReset();
  });

  it("points anonymous visitors to the login page and shows Log in links", () => {
    vi.mocked(useAuth).mockReturnValue({
      user: null,
      token: null,
      loading: false,
    });

    renderNavBar();

    const investigateLinks = screen
      .getAllByRole("link", { name: /^investigate$/i })
      .map((link) => link.getAttribute("href"));
    expect(investigateLinks).toEqual(["/login", "/login"]);

    const loginLinks = screen.getAllByRole("link", { name: /^log in$/i });
    expect(loginLinks.length).toBeGreaterThanOrEqual(2);
    loginLinks.forEach((link) =>
      expect(link).toHaveAttribute("href", "/login"),
    );

    expect(
      screen.queryByRole("link", { name: /profile/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /sign out/i }),
    ).not.toBeInTheDocument();
  });

  it("shows profile and sign out controls for authenticated users", () => {
    vi.mocked(useAuth).mockReturnValue({
      user: { uid: "user-9" },
      token: "tok",
      loading: false,
    });

    renderNavBar();

    const investigateLinks = screen
      .getAllByRole("link", { name: /^investigate$/i })
      .map((link) => link.getAttribute("href"));
    expect(investigateLinks).toEqual(["/countries", "/countries"]);

    const profileLinks = screen.getAllByRole("link", { name: /profile/i });
    expect(profileLinks).toHaveLength(2);
    profileLinks.forEach((link) =>
      expect(link).toHaveAttribute("href", "/profile/user-9"),
    );

    expect(screen.getAllByRole("button", { name: /sign out/i })).toHaveLength(2);
    expect(screen.queryByRole("link", { name: /^log in$/i })).not.toBeInTheDocument();
  });

  it("signs out, clears the token and navigates home when sign out is clicked", async () => {
    vi.mocked(useAuth).mockReturnValue({
      user: { uid: "user-9" },
      token: "tok",
      loading: false,
    });
    localStorage.setItem("token", "tok");

    renderNavBar();
    fireEvent.click(screen.getAllByRole("button", { name: /sign out/i })[0]);

    await waitFor(() => expect(auth.signOut).toHaveBeenCalled());
    expect(localStorage.getItem("token")).toBeNull();
    expect(mockNavigate).toHaveBeenCalledWith("/");
  });

  it("opens the sidebar from the toggle button and closes it with the X button", () => {
    vi.mocked(useAuth).mockReturnValue({
      user: null,
      token: null,
      loading: false,
    });

    renderNavBar();

    const [toggleButton, closeButton] = screen.getAllByRole("button");

    expect(sidebar()).toHaveClass("translate-x-full");
    expect(overlay()).toBeNull();

    fireEvent.click(toggleButton);
    expect(sidebar()).toHaveClass("translate-x-0");
    expect(overlay()).not.toBeNull();

    fireEvent.click(closeButton);
    expect(overlay()).toBeNull();
    expect(sidebar()).toHaveClass("translate-x-full");
  });

  it("closes the sidebar via the overlay click", () => {
    vi.mocked(useAuth).mockReturnValue({
      user: null,
      token: null,
      loading: false,
    });

    renderNavBar();
    fireEvent.click(screen.getAllByRole("button")[0]);
    expect(overlay()).not.toBeNull();

    fireEvent.click(overlay()!);
    expect(overlay()).toBeNull();
    expect(sidebar()).toHaveClass("translate-x-full");
  });

  it("closes the sidebar when clicking outside of it", () => {
    vi.mocked(useAuth).mockReturnValue({
      user: null,
      token: null,
      loading: false,
    });

    renderNavBar();
    fireEvent.click(screen.getAllByRole("button")[0]);
    expect(overlay()).not.toBeNull();

    fireEvent.mouseDown(document.body);
    expect(overlay()).toBeNull();
  });

  it("keeps the sidebar open when clicking inside of it", () => {
    vi.mocked(useAuth).mockReturnValue({
      user: null,
      token: null,
      loading: false,
    });

    renderNavBar();
    fireEvent.click(screen.getAllByRole("button")[0]);

    fireEvent.mouseDown(screen.getByRole("heading", { name: /menu/i }));
    expect(overlay()).not.toBeNull();
  });

  it("closes the sidebar when a sidebar link is clicked", () => {
    vi.mocked(useAuth).mockReturnValue({
      user: null,
      token: null,
      loading: false,
    });

    renderNavBar();
    fireEvent.click(screen.getAllByRole("button")[0]);

    // Home is the only "Home" link; the rest also exist in the desktop nav,
    // which renders first, so the sidebar copies are the second matches.
    fireEvent.click(screen.getAllByRole("link", { name: /^home$/i })[0]);
    expect(overlay()).toBeNull();
    for (const name of [/^investigate$/i, /^leaderboard$/i, /^about us$/i, /^log in$/i]) {
      fireEvent.click(screen.getAllByRole("link", { name })[1]);
      expect(overlay()).toBeNull();
    }
  });

  it("closes the sidebar when an authenticated user clicks a sidebar link", () => {
    vi.mocked(useAuth).mockReturnValue({
      user: { uid: "user-9" },
      token: "tok",
      loading: false,
    });

    renderNavBar();
    fireEvent.click(screen.getAllByRole("button")[0]);

    fireEvent.click(screen.getAllByRole("link", { name: /^home$/i })[0]);
    expect(overlay()).toBeNull();
    for (const name of [/^investigate$/i, /^leaderboard$/i, /^about us$/i, /^profile$/i]) {
      fireEvent.click(screen.getAllByRole("link", { name })[1]);
      expect(overlay()).toBeNull();
    }
  });
});
