import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, useParams } from "react-router-dom";
import { useApp } from "@/context/AppContext";
import { caseFilesApi } from "@/api/caseFiles";
import type { CaseFile } from "@/types";
import CaseFilesPage from "./CaseFilesPage";

vi.mock("@/context/AppContext", () => ({ useApp: vi.fn() }));
vi.mock("@/api/caseFiles", () => ({
  caseFilesApi: { getByCountry: vi.fn() },
}));
vi.mock("react-router-dom", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react-router-dom")>();
  return { ...actual, useParams: vi.fn() };
});

function makeCaseFile(overrides: Partial<CaseFile> = {}): CaseFile {
  return {
    id: 1,
    articleId: 101,
    articleContent: "content",
    articleTitle: "A headline",
    publishDate: "2024-01-01",
    summaryYoung: "",
    summaryOld: "",
    countryId: 1,
    photoUrl: "https://img.example/photo.jpg",
    ...overrides,
  };
}

function renderPage(countryId: string | undefined) {
  vi.mocked(useParams).mockReturnValue(
    countryId === undefined ? {} : { countryId },
  );
  return render(
    <MemoryRouter>
      <CaseFilesPage />
    </MemoryRouter>,
  );
}

const canadaCountry = {
  id: 1,
  flag: "https://flag.example/ca.png",
  countryCode: "CA",
  name: "Canada",
  languageCode: "en",
  silhouette: "https://img.example/ca.png",
};

describe("CaseFilesPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useApp).mockReturnValue({
      countries: [canadaCountry],
      isHelpModalOpen: false,
      toggleHelpModal: vi.fn(),
    });
  });

  it("shows each case's publish date", async () => {
    vi.mocked(caseFilesApi.getByCountry).mockResolvedValue([
      makeCaseFile({ id: 10, publishDate: "2026-12-19" }),
    ]);

    renderPage("1");

    expect(await screen.findByText("2026-12-19")).toBeInTheDocument();
  });

  it("renders the country header, flag, and case file links with truncated titles", async () => {
    const longTitle = "This is a really long headline ".repeat(5); // > 75 chars
    vi.mocked(caseFilesApi.getByCountry).mockResolvedValue([
      makeCaseFile({ id: 10, articleId: 101, articleTitle: "Short title" }),
      makeCaseFile({ id: 11, articleId: 102, articleTitle: longTitle }),
    ]);

    renderPage("1");

    expect(
      await screen.findByRole("heading", { name: "Case Files: Canada" }),
    ).toBeInTheDocument();
    expect(screen.getByAltText("Canada flag")).toBeInTheDocument();

    const container = screen
      .getByRole("heading", { name: "Case Files: Canada" })
      .closest(".min-h-screen")!;
    expect(container.getAttribute("style")).toContain("bhs4wnqt42myqxsl1tui");

    expect(screen.getByText("Short title")).toBeInTheDocument();
    expect(screen.getByText(longTitle.substring(0, 75) + "...")).toBeInTheDocument();

    const links = screen.getAllByRole("link");
    expect(links[0]).toHaveAttribute("href", "/countries/1/case_files/10");
    expect(links[1]).toHaveAttribute("href", "/countries/1/case_files/11");
    expect(screen.getByText("Case #101")).toBeInTheDocument();
    expect(screen.getByText("Case #102")).toBeInTheDocument();
  });

  it("applies a generic background to a newly added country", async () => {
    vi.mocked(useApp).mockReturnValue({
      countries: [canadaCountry, { ...canadaCountry, id: 8, name: "France" }],
      isHelpModalOpen: false,
      toggleHelpModal: vi.fn(),
    });
    vi.mocked(caseFilesApi.getByCountry).mockResolvedValue([]);

    renderPage("8");

    const heading = await screen.findByRole("heading", {
      name: "Case Files: France",
    });
    expect(
      heading.closest(".min-h-screen")!.style.backgroundImage,
    ).not.toBe("none");
  });

  it("shows an error message when the fetch fails", async () => {
    vi.mocked(caseFilesApi.getByCountry).mockRejectedValue(
      new Error("boom"),
    );

    renderPage("1");

    expect(await screen.findByText("Error: boom")).toBeInTheDocument();
  });

  it("renders without a country name or flag when the country is unknown", async () => {
    vi.mocked(caseFilesApi.getByCountry).mockResolvedValue([]);

    renderPage("9");

    const heading = await screen.findByRole("heading", {
      name: /^Case Files:/,
    });
    expect(heading.textContent!.trim()).toBe("Case Files:");
    expect(screen.queryByAltText(/flag/)).not.toBeInTheDocument();

    const container = heading.closest(".min-h-screen")!;
    expect(container.style.backgroundImage).toBe("none");
  });

  it("skips the fetch and renders neutrally when there is no countryId param", async () => {
    renderPage(undefined);

    const heading = screen.getByRole("heading", { name: /^Case Files:/ });
    expect(heading.textContent!.trim()).toBe("Case Files:");
    expect(caseFilesApi.getByCountry).not.toHaveBeenCalled();

    const container = heading.closest(".min-h-screen")!;
    expect(container.style.backgroundImage).toBe("none");
  });
});