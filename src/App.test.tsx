import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import App from "./App";

vi.mock("@/context/AuthContext", () => ({ useAuth: vi.fn() }));
vi.mock("react-toastify", () => ({
  ToastContainer: () => <div data-testid="toast-container" />,
}));
vi.mock("@/components/NavBar", () => ({
  default: () => <div data-testid="navbar" />,
}));
vi.mock("@/components/About", () => ({
  default: () => <div data-testid="about-page" />,
}));
vi.mock("@/components/Login", () => ({
  default: () => <div data-testid="login-page" />,
}));
vi.mock("@/components/Register", () => ({
  default: () => <div data-testid="register-page" />,
}));
vi.mock("@/pages/Home", () => ({
  default: () => <div data-testid="home-page" />,
}));
vi.mock("@/pages/ProfilePage", () => ({
  default: () => <div data-testid="profile-page" />,
}));
vi.mock("@/pages/LeaderboardPage", () => ({
  default: () => <div data-testid="leaderboard-page" />,
}));
vi.mock("@/pages/CountriesPage", () => ({
  default: () => <div data-testid="countries-page" />,
}));
vi.mock("@/pages/CaseFilesPage", () => ({
  default: () => <div data-testid="casefiles-page" />,
}));
vi.mock("@/pages/CaseDetailsPage", () => ({
  default: () => <div data-testid="case-details-page" />,
}));
vi.mock("@/pages/QuestionsPage", () => ({
  default: () => <div data-testid="questions-page" />,
}));
vi.mock("@/pages/ResultsPage", () => ({
  default: () => <div data-testid="results-page" />,
}));
vi.mock("@/pages/NotFoundPage", () => ({
  default: () => <div data-testid="not-found-page" />,
}));

function LocationProbe() {
  const location = useLocation();
  return <div data-testid="location">{location.pathname}</div>;
}

function renderApp(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
      <LocationProbe />
    </MemoryRouter>,
  );
}

function setAuthState(user: { uid: string } | null, loading: boolean) {
  vi.mocked(useAuth).mockReturnValue({ user, token: user ? "tok" : null, loading });
}

describe("App routing", () => {
  beforeEach(() => {
    setAuthState(null, false);
  });

  it("renders the navbar and toast container around the routes", () => {
    renderApp("/");
    expect(screen.getByTestId("navbar")).toBeInTheDocument();
    expect(screen.getByTestId("toast-container")).toBeInTheDocument();
  });

  it.each([
    ["/", "home-page"],
    ["/login", "login-page"],
    ["/register", "register-page"],
    ["/leaderboard", "leaderboard-page"],
    ["/about", "about-page"],
  ])("renders the public %s route", (path, testId) => {
    renderApp(path);
    expect(screen.getByTestId(testId)).toBeInTheDocument();
  });

  it.each([
    ["/profile/42", "profile-page"],
    ["/countries", "countries-page"],
    ["/countries/1/casefiles", "casefiles-page"],
    ["/countries/1/case_files/2", "case-details-page"],
    ["/countries/1/case_files/2/questions", "questions-page"],
    ["/countries/1/case_files/2/questions/results", "results-page"],
  ])("renders %s for authenticated users", (path, testId) => {
    setAuthState({ uid: "u1" }, false);
    renderApp(path);
    expect(screen.getByTestId(testId)).toBeInTheDocument();
  });

  it("shows a loading state inside protected routes while auth resolves", () => {
    setAuthState(null, true);
    renderApp("/profile/42");
    expect(screen.getByText("Loading...")).toBeInTheDocument();
    expect(screen.queryByTestId("profile-page")).not.toBeInTheDocument();
  });

  it("redirects unauthenticated users from protected routes to /login", () => {
    renderApp("/countries");
    expect(screen.getByTestId("location")).toHaveTextContent("/login");
    expect(screen.getByTestId("login-page")).toBeInTheDocument();
    expect(screen.queryByTestId("countries-page")).not.toBeInTheDocument();
  });

  it("redirects unauthenticated deep links to /login", () => {
    renderApp("/countries/1/case_files/2/questions/results");
    expect(screen.getByTestId("location")).toHaveTextContent("/login");
    expect(screen.getByTestId("login-page")).toBeInTheDocument();
  });

  it("renders the not found page for unknown routes", () => {
    renderApp("/definitely-not-a-route");
    expect(screen.getByTestId("not-found-page")).toBeInTheDocument();
  });
});