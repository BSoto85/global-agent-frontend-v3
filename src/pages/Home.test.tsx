import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import Home from "./Home";

vi.mock("@/context/AuthContext", () => ({ useAuth: vi.fn() }));
vi.mock("react-router-dom", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react-router-dom")>();
  return { ...actual, useNavigate: vi.fn() };
});

const mockNavigate = vi.fn();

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
});