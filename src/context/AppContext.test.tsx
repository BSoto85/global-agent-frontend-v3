import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { fireEvent } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { countriesApi } from "@/api/countries";
import { AppProvider, useApp } from "./AppContext";

vi.mock("@/api/countries", () => ({
  countriesApi: { getAll: vi.fn() },
}));

const mockGetAll = vi.mocked(countriesApi.getAll);

function Consumer() {
  const { countries, isHelpModalOpen, toggleHelpModal } = useApp();
  return (
    <div>
      <span data-testid="count">{countries.length}</span>
      <span data-testid="help">{String(isHelpModalOpen)}</span>
      <button onClick={toggleHelpModal}>toggle</button>
    </div>
  );
}

const renderProvider = () =>
  render(
    <AppProvider>
      <Consumer />
    </AppProvider>,
  );

describe("AppProvider", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("loads countries on mount", async () => {
    mockGetAll.mockResolvedValue([
      {
        id: 1,
        flag: "f",
        countryCode: "ca",
        name: "Canada",
        languageCode: "en",
        silhouette: "s",
      },
    ]);

    renderProvider();

    await waitFor(() =>
      expect(screen.getByTestId("count")).toHaveTextContent("1"),
    );
  });

  it("toggles the help modal", async () => {
    mockGetAll.mockResolvedValue([]);
    const user = userEvent.setup();

    renderProvider();

    expect(screen.getByTestId("help")).toHaveTextContent("false");
    await user.click(screen.getByText("toggle"));
    expect(screen.getByTestId("help")).toHaveTextContent("true");
    await user.click(screen.getByText("toggle"));
    expect(screen.getByTestId("help")).toHaveTextContent("false");
  });

  it("exposes inert defaults outside the provider", () => {
    function Outside() {
      const { countries, isHelpModalOpen, toggleHelpModal } = useApp();
      return (
        <button
          onClick={() => toggleHelpModal()}
          data-testid="outside"
        >{`${countries.length}-${isHelpModalOpen}`}</button>
      );
    }

    render(<Outside />);

    expect(screen.getByTestId("outside")).toHaveTextContent("0-false");
    fireEvent.click(screen.getByTestId("outside"));
    expect(screen.getByTestId("outside")).toHaveTextContent("0-false");
  });

  it("logs and keeps an empty list when loading fails", async () => {
    const consoleError = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});
    mockGetAll.mockRejectedValue(new Error("network"));

    renderProvider();

    await waitFor(() => expect(consoleError).toHaveBeenCalled());
    expect(screen.getByTestId("count")).toHaveTextContent("0");
  });
});