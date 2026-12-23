import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, useParams } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { useUserProfile } from "@/context/UserProfileContext";
import { profileApi } from "@/api/profile";
import { caseFilesApi } from "@/api/caseFiles";
import type { CaseFile, User } from "@/types";
import CaseDetailsPage from "./CaseDetailsPage";

vi.mock("@/context/AuthContext", () => ({ useAuth: vi.fn() }));
vi.mock("@/context/UserProfileContext", () => ({ useUserProfile: vi.fn() }));
vi.mock("@/api/profile", () => ({ profileApi: { getByUid: vi.fn() } }));
vi.mock("@/api/caseFiles", () => ({
  caseFilesApi: { getByCountry: vi.fn() },
}));
vi.mock("@/components/AlertModal", () => ({
  default: ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => (
    <div data-testid="alert-modal">
      {isOpen ? "open" : "closed"}
      <button onClick={onClose}>Close alert</button>
    </div>
  ),
}));
vi.mock("react-router-dom", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react-router-dom")>();
  return { ...actual, useParams: vi.fn() };
});

const FOLDER_IMAGE =
  "https://res.cloudinary.com/dhexjuuzd/image/upload/v1720022191/images_8_nwnyck.jpg";

function makeCaseFile(overrides: Partial<CaseFile> = {}): CaseFile {
  return {
    id: 2,
    articleId: 22,
    articleContent: "FULL CONTENT",
    articleTitle: "Big News",
    publishDate: "2024-01-01",
    summaryYoung: "",
    summaryOld: "",
    countryId: 1,
    photoUrl: "https://img.example/photo.jpg",
    ...overrides,
  };
}

function renderPage(params: { countryId?: string; caseFileId?: string }) {
  vi.mocked(useParams).mockReturnValue(params);
  return render(
    <MemoryRouter>
      <CaseDetailsPage />
    </MemoryRouter>,
  );
}

describe("CaseDetailsPage", () => {
  const adultProfile: User = {
    id: 7,
    uid: "u1",
    email: "ada@example.com",
    firstName: "Ada",
    lastName: "Lovelace",
    dob: "1991-01-01",
    photo: null,
    createdAt: "2024-01-01",
  };

  beforeEach(() => {
    vi.mocked(useAuth).mockReturnValue({
      user: null,
      token: "tok",
      loading: false,
    });
    vi.mocked(useUserProfile).mockReturnValue({
      userProfile: null,
      userStats: null,
      setUserProfile: vi.fn(),
      setUserStats: vi.fn(),
    });
    vi.mocked(profileApi.getByUid).mockResolvedValue(adultProfile);
  });

  it("stays loading and skips the fetch without a countryId", () => {
    renderPage({});
    expect(screen.getByText("Loading...")).toBeInTheDocument();
    expect(caseFilesApi.getByCountry).not.toHaveBeenCalled();
  });

  it("stays loading and skips the fetch without a caseFileId", () => {
    renderPage({ countryId: "1" });
    expect(screen.getByText("Loading...")).toBeInTheDocument();
    expect(caseFilesApi.getByCountry).not.toHaveBeenCalled();
  });

  it("shows the error message when the fetch fails", async () => {
    vi.mocked(caseFilesApi.getByCountry).mockRejectedValue(
      new Error("server error"),
    );
    renderPage({ countryId: "1", caseFileId: "2" });

    expect(await screen.findByText("Error: server error")).toBeInTheDocument();
    expect(caseFilesApi.getByCountry).toHaveBeenCalledWith(1);
  });

  it("reports a missing case file", async () => {
    vi.mocked(caseFilesApi.getByCountry).mockResolvedValue([
      makeCaseFile({ id: 99 }),
    ]);
    renderPage({ countryId: "1", caseFileId: "2" });

    expect(
      await screen.findByText("Error: Case file not found"),
    ).toBeInTheDocument();
  });

  it("shows the older summary for adult users and supports toggling and the modal", async () => {
    vi.mocked(useAuth).mockReturnValue({
      user: { uid: "u1" },
      token: "tok",
      loading: false,
    });
    vi.mocked(useUserProfile).mockReturnValue({
      userProfile: adultProfile,
      userStats: null,
      setUserProfile: vi.fn(),
      setUserStats: vi.fn(),
    });
    vi.mocked(caseFilesApi.getByCountry).mockResolvedValue([
      makeCaseFile({
        summaryYoung: JSON.stringify({ younger_summary: ["y1"] }),
        summaryOld: JSON.stringify({ older_summary: ["o1", "o2"] }),
      }),
    ]);

    renderPage({ countryId: "1", caseFileId: "2" });

    expect(await screen.findByRole("heading", { name: "Big News" })).toBeInTheDocument();
    expect(screen.getByAltText("Case")).toHaveAttribute(
      "src",
      "https://img.example/photo.jpg",
    );
    expect(screen.getByText("Case Brief:")).toBeInTheDocument();
    expect(screen.getByText("o1")).toBeInTheDocument();
    expect(screen.getByText("o2")).toBeInTheDocument();
    expect(screen.queryByText("y1")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "View Full Case File" }));
    expect(screen.getByText("Full Case File:")).toBeInTheDocument();
    expect(screen.getByText("FULL CONTENT")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "View Case Brief" }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "View Case Brief" }));
    expect(screen.getByText("Case Brief:")).toBeInTheDocument();

    expect(screen.getByTestId("alert-modal")).toHaveTextContent("closed");
    fireEvent.click(screen.getByRole("button", { name: "Collect the Evidence" }));
    expect(screen.getByTestId("alert-modal")).toHaveTextContent("open");
    fireEvent.click(screen.getByRole("button", { name: "Close alert" }));
    expect(screen.getByTestId("alert-modal")).toHaveTextContent("closed");
  });

  it("falls back to the folder image for blocked URLs and shows the younger summary for guests", async () => {
    vi.mocked(caseFilesApi.getByCountry).mockResolvedValue([
      makeCaseFile({
        photoUrl: "https://www.globenewswire.com/newsroom/ti/12345",
        summaryYoung: JSON.stringify({ younger_summary: ["y1", "y2"] }),
        summaryOld: JSON.stringify({ older_summary: ["o1"] }),
      }),
    ]);

    renderPage({ countryId: "1", caseFileId: "2" });

    expect(await screen.findByAltText("Case")).toHaveAttribute("src", FOLDER_IMAGE);
    expect(screen.getByText("Case Brief:")).toBeInTheDocument();
    expect(screen.getByText("y1")).toBeInTheDocument();
    expect(screen.getByText("y2")).toBeInTheDocument();
    expect(screen.queryByText("o1")).not.toBeInTheDocument();
  });

  it("falls back to the folder image for empty URLs and serves minors the younger summary", async () => {
    const youngDob = `${new Date().getFullYear() - 10}-01-01`;
    vi.mocked(useAuth).mockReturnValue({
      user: { uid: "u1", dob: youngDob },
      token: "tok",
      loading: false,
    });
    vi.mocked(caseFilesApi.getByCountry).mockResolvedValue([
      makeCaseFile({
        photoUrl: "",
        summaryYoung: JSON.stringify({ younger_summary: ["y1"] }),
        summaryOld: JSON.stringify({ older_summary: ["o1"] }),
      }),
    ]);

    renderPage({ countryId: "1", caseFileId: "2" });

    expect(await screen.findByAltText("Case")).toHaveAttribute("src", FOLDER_IMAGE);
    expect(screen.getByText("y1")).toBeInTheDocument();
    expect(screen.queryByText("o1")).not.toBeInTheDocument();
  });

  it("renders the raw article when summaries are not valid JSON", async () => {
    vi.mocked(caseFilesApi.getByCountry).mockResolvedValue([
      makeCaseFile({
        summaryYoung: "{not-json",
        summaryOld: "",
      }),
    ]);

    renderPage({ countryId: "1", caseFileId: "2" });

    expect(
      await screen.findByRole("heading", { name: "Case Details:" }),
    ).toBeInTheDocument();
    expect(screen.getByText("FULL CONTENT")).toBeInTheDocument();
  });

  it("renders an empty brief when the parsed summary has no list", async () => {
    vi.mocked(caseFilesApi.getByCountry).mockResolvedValue([
      makeCaseFile({
        summaryYoung: "{}",
        summaryOld: "",
      }),
    ]);

    renderPage({ countryId: "1", caseFileId: "2" });

    expect(await screen.findByText("Case Brief:")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Big News" }),
    ).toBeInTheDocument();
    expect(screen.queryByText("FULL CONTENT")).not.toBeInTheDocument();
  });

  it("renders an empty older brief when older_summary is missing", async () => {
    vi.mocked(useAuth).mockReturnValue({
      user: { uid: "u1", dob: "1990-01-01" },
      token: "tok",
      loading: false,
    });
    vi.mocked(caseFilesApi.getByCountry).mockResolvedValue([
      makeCaseFile({
        summaryYoung: "{}",
        summaryOld: "{}",
      }),
    ]);

    renderPage({ countryId: "1", caseFileId: "2" });

    expect(await screen.findByText("Case Brief:")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Big News" }),
    ).toBeInTheDocument();
    expect(screen.queryByText("FULL CONTENT")).not.toBeInTheDocument();
  });

  it("swaps in the folder image when the photo fails to load", async () => {
    vi.mocked(caseFilesApi.getByCountry).mockResolvedValue([
      makeCaseFile({ photoUrl: "https://img.example/broken.jpg" }),
    ]);

    renderPage({ countryId: "1", caseFileId: "2" });

    const img = await screen.findByAltText("Case");
    expect(img).toHaveAttribute("src", "https://img.example/broken.jpg");

    fireEvent.error(img);
    expect(img).toHaveAttribute("src", FOLDER_IMAGE);
  });

  it("fetches the profile when the context has none", async () => {
    vi.mocked(useAuth).mockReturnValue({
      user: { uid: "u1" },
      token: "tok",
      loading: false,
    });
    const setProfile = vi.fn();
    vi.mocked(useUserProfile).mockReturnValue({
      userProfile: null,
      userStats: null,
      setUserProfile: setProfile,
      setUserStats: vi.fn(),
    });
    vi.mocked(caseFilesApi.getByCountry).mockResolvedValue([
      makeCaseFile({ summaryYoung: "", summaryOld: "" }),
    ]);

    renderPage({ countryId: "1", caseFileId: "2" });

    expect(await screen.findByRole("heading", { name: "Big News" })).toBeInTheDocument();
    expect(profileApi.getByUid).toHaveBeenCalledWith("u1", "tok");
    expect(setProfile).toHaveBeenCalledWith(adultProfile);
  });

  it("still shows the case when the profile fetch fails", async () => {
    vi.mocked(useAuth).mockReturnValue({
      user: { uid: "u1" },
      token: "tok",
      loading: false,
    });
    vi.mocked(profileApi.getByUid).mockRejectedValue(new Error("offline"));
    vi.mocked(caseFilesApi.getByCountry).mockResolvedValue([
      makeCaseFile({ summaryYoung: "", summaryOld: "" }),
    ]);

    renderPage({ countryId: "1", caseFileId: "2" });

    expect(await screen.findByRole("heading", { name: "Big News" })).toBeInTheDocument();
  });
});