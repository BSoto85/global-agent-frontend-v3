import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, useNavigate } from "react-router-dom";
import { useApp } from "@/context/AppContext";
import CountriesPage from "./CountriesPage";

vi.mock("@/context/AppContext", () => ({ useApp: vi.fn() }));
vi.mock("react-router-dom", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react-router-dom")>();
  return { ...actual, useNavigate: vi.fn() };
});
vi.mock("@/components/HelpModal", () => ({
  default: ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => (
    <div data-testid="help-modal">
      {isOpen ? "open" : "closed"}
      <button onClick={onClose}>Close help</button>
    </div>
  ),
}));

const mockNavigate = vi.fn();
const mockToggleHelpModal = vi.fn();

const countries = [
  {
    id: 1,
    flag: "https://flag.example/uk.png",
    countryCode: "GB",
    name: "United Kingdom",
    languageCode: "en",
    silhouette: "https://img.example/uk-silhouette.png",
  },
  {
    id: 2,
    flag: "https://flag.example/us.png",
    countryCode: "US",
    name: "United States",
    languageCode: "en",
    silhouette: "https://img.example/us-silhouette.png",
  },
];

function renderPage(isHelpModalOpen = false) {
  vi.mocked(useApp).mockReturnValue({
    countries,
    isHelpModalOpen,
    toggleHelpModal: mockToggleHelpModal,
  });
  return render(
    <MemoryRouter>
      <CountriesPage />
    </MemoryRouter>,
  );
}

describe("CountriesPage", () => {
  beforeEach(() => {
    mockNavigate.mockReset();
    mockToggleHelpModal.mockReset();
    vi.mocked(useNavigate).mockReturnValue(mockNavigate);
  });

  it("renders a button per country with the prompt heading", () => {
    renderPage();
    expect(
      screen.getByRole("heading", {
        name: "Where Should We Investigate Today?",
      }),
    ).toBeInTheDocument();
    expect(screen.getByText("United Kingdom")).toBeInTheDocument();
    expect(screen.getByText("United States")).toBeInTheDocument();
    expect(screen.getByAltText("United Kingdom silhouette")).toBeInTheDocument();
    expect(screen.getByAltText("Detective")).toBeInTheDocument();
  });

  it("navigates to the case files page and highlights the clicked country", () => {
    renderPage();

    const ukButton = screen.getByRole("button", { name: /United Kingdom/ });
    const usButton = screen.getByRole("button", { name: /United States/ });

    expect(ukButton).toHaveClass("border-teal/30");

    fireEvent.click(ukButton);

    expect(mockNavigate).toHaveBeenCalledWith("/countries/1/casefiles");
    expect(ukButton).toHaveClass("border-gold");
    expect(usButton).toHaveClass("border-teal/30");
    expect(usButton).not.toHaveClass("border-gold");
  });

  it("toggles the help modal from the How to Play button", () => {
    renderPage();
    expect(screen.getByTestId("help-modal")).toHaveTextContent("closed");

    fireEvent.click(screen.getByRole("button", { name: "How to Play" }));
    expect(mockToggleHelpModal).toHaveBeenCalledTimes(1);
  });

  it("shows the help modal when it is open and closes it via its close button", () => {
    renderPage(true);
    expect(screen.getByTestId("help-modal")).toHaveTextContent("open");

    fireEvent.click(screen.getByRole("button", { name: "Close help" }));
    expect(mockToggleHelpModal).toHaveBeenCalledTimes(1);
  });
});