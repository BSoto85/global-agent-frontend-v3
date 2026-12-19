import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import {
  MemoryRouter,
  useLocation,
  useNavigate,
  useParams,
} from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { useUserProfile } from "@/context/UserProfileContext";
import { questionsApi } from "@/api/questions";
import { profileApi } from "@/api/profile";
import type { Question, User } from "@/types";
import QuestionsPage from "./QuestionsPage";

vi.mock("@/context/AuthContext", () => ({ useAuth: vi.fn() }));
vi.mock("@/context/UserProfileContext", () => ({ useUserProfile: vi.fn() }));
vi.mock("@/api/questions", () => ({
  questionsApi: {
    getYoungerByCaseFileId: vi.fn(),
    getOlderByCaseFileId: vi.fn(),
    getOlderByArticleId: vi.fn(),
  },
}));
vi.mock("@/api/profile", () => ({
  profileApi: { getByUid: vi.fn(), update: vi.fn() },
}));
vi.mock("react-router-dom", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react-router-dom")>();
  return {
    ...actual,
    useParams: vi.fn(),
    useNavigate: vi.fn(),
    useLocation: vi.fn(),
  };
});

const mockNavigate = vi.fn();

const q1: Question = {
  id: 1,
  question: "Q1?",
  correctAnswer: "A1",
  incorrectAnswer1: "B1",
  incorrectAnswer2: "C1",
  incorrectAnswer3: "D1",
};

const q2: Question = {
  id: 2,
  question: "Q2?",
  correctAnswer: "A2",
  incorrectAnswer1: "B2",
  incorrectAnswer2: "C2",
  incorrectAnswer3: "D2",
};

function makeProfile(dob: string | null): User {
  return {
    id: 7,
    uid: "u1",
    email: "ada@example.com",
    firstName: "Ada",
    lastName: "Lovelace",
    dob,
    photo: null,
    createdAt: "2024-01-01",
  };
}

let currentProfile: User | null = null;
const mockSetUserProfile = vi.fn((p: User | null) => {
  currentProfile = p;
});

function renderPage(params: { countryId?: string; caseFileId?: string }) {
  vi.mocked(useParams).mockReturnValue(params);
  return render(
    <MemoryRouter>
      <QuestionsPage />
    </MemoryRouter>,
  );
}

function clickAnswer(value: string) {
  const radio = screen
    .getAllByRole("radio")
    .find((input) => (input as HTMLInputElement).value === value)!;
  fireEvent.click(radio);
  return radio;
}

function submitForm() {
  fireEvent.submit(document.querySelector("form")!);
}

describe("QuestionsPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockNavigate.mockReset();
    mockSetUserProfile.mockClear();
    currentProfile = null;

    vi.mocked(useNavigate).mockReturnValue(mockNavigate);
    vi.mocked(useLocation).mockReturnValue({ state: undefined });
    vi.mocked(useAuth).mockReturnValue({
      user: { uid: "u1" },
      token: "tok",
      loading: false,
    });
    vi.mocked(useUserProfile).mockImplementation(() => ({
      userProfile: currentProfile,
      userStats: null,
      setUserProfile: mockSetUserProfile,
      setUserStats: vi.fn(),
    }));
    vi.mocked(questionsApi.getOlderByArticleId).mockResolvedValue([q1, q2]);
    vi.mocked(questionsApi.getYoungerByCaseFileId).mockResolvedValue([q1]);
    vi.mocked(profileApi.getByUid).mockResolvedValue(makeProfile(null));
  });

  it("shows the loading state while required inputs are missing", () => {
    renderPage({});
    expect(screen.getByText("Loading questions...")).toBeInTheDocument();

    cleanup();
    renderPage({ countryId: "1" });
    expect(screen.getByText("Loading questions...")).toBeInTheDocument();

    cleanup();
    vi.mocked(useAuth).mockReturnValue({
      user: null,
      token: "tok",
      loading: false,
    });
    renderPage({ countryId: "1", caseFileId: "5" });
    expect(screen.getByText("Loading questions...")).toBeInTheDocument();

    cleanup();
    vi.mocked(useAuth).mockReturnValue({
      user: { uid: "u1" },
      token: null,
      loading: false,
    });
    renderPage({ countryId: "1", caseFileId: "5" });
    expect(screen.getByText("Loading questions...")).toBeInTheDocument();

    expect(questionsApi.getYoungerByCaseFileId).not.toHaveBeenCalled();
    expect(questionsApi.getOlderByArticleId).not.toHaveBeenCalled();
    expect(profileApi.getByUid).not.toHaveBeenCalled();
  });

  it("caps the quiz at four questions even when the API returns more", async () => {
    currentProfile = makeProfile("1996-01-01");
    vi.mocked(questionsApi.getOlderByArticleId).mockResolvedValue([
      q1, q2, q1, q2, q1, q2, q1, q2,
    ]);
    renderPage({ countryId: "1", caseFileId: "5" });

    expect(await screen.findByText("Q1?")).toBeInTheDocument();

    clickAnswer("A1");
    submitForm();
    clickAnswer("A2");
    submitForm();
    clickAnswer("A1");
    submitForm();
    clickAnswer("A2");
    submitForm();

    expect(mockNavigate).toHaveBeenCalledWith(
      "/countries/1/case_files/5/questions/results",
      { state: { score: 4, totalQuestions: 4 } },
    );
  });

  it("serves older questions to adult users and walks through the quiz", async () => {
    currentProfile = makeProfile("1996-01-01");
    renderPage({ countryId: "1", caseFileId: "5" });

    expect(await screen.findByText("Q1?")).toBeInTheDocument();
    expect(questionsApi.getOlderByArticleId).toHaveBeenCalledWith(5);
    expect(questionsApi.getYoungerByCaseFileId).not.toHaveBeenCalled();
    expect(profileApi.getByUid).not.toHaveBeenCalled();

    const submit = screen.getByRole("button", { name: "Submit" });
    expect(submit).toBeDisabled();

    clickAnswer("A1");
    expect(submit).toBeEnabled();
    submitForm();

    expect(await screen.findByText("Q2?")).toBeInTheDocument();

    clickAnswer("B2");
    submitForm();

    expect(mockNavigate).toHaveBeenCalledWith(
      "/countries/1/case_files/5/questions/results",
      { state: { score: 1, totalQuestions: 2 } },
    );
  });

  it("fetches the profile when missing and finishes a single-question quiz", async () => {
    vi.mocked(useLocation).mockReturnValue({ state: { refresh: 1 } });
    vi.mocked(questionsApi.getYoungerByCaseFileId).mockResolvedValue([q1]);
    renderPage({ countryId: "1", caseFileId: "5" });

    expect(await screen.findByText("Q1?")).toBeInTheDocument();
    expect(profileApi.getByUid).toHaveBeenCalledWith("u1", "tok");
    expect(mockSetUserProfile).toHaveBeenCalledWith(
      expect.objectContaining({ id: 7 }),
    );

    clickAnswer("A1");
    submitForm();

    expect(mockNavigate).toHaveBeenCalledWith(
      "/countries/1/case_files/5/questions/results",
      { state: { score: 1, totalQuestions: 1 } },
    );
  });

  it("serves younger questions when the user is under 15", async () => {
    const youngDob = `${new Date().getFullYear() - 10}-01-01`;
    currentProfile = makeProfile(youngDob);
    renderPage({ countryId: "1", caseFileId: "5" });

    expect(await screen.findByText("Q1?")).toBeInTheDocument();
    expect(questionsApi.getYoungerByCaseFileId).toHaveBeenCalledWith(5);
    expect(questionsApi.getOlderByArticleId).not.toHaveBeenCalled();
  });

  it("handles a null profile returned by the API", async () => {
    vi.mocked(profileApi.getByUid).mockResolvedValue(null as unknown as User);
    renderPage({ countryId: "1", caseFileId: "5" });

    expect(await screen.findByText("Q1?")).toBeInTheDocument();
    expect(questionsApi.getYoungerByCaseFileId).toHaveBeenCalledWith(5);
  });

  it("reports when there are no questions for the case", async () => {
    vi.mocked(questionsApi.getYoungerByCaseFileId).mockResolvedValue([]);
    renderPage({ countryId: "1", caseFileId: "5" });

    expect(
      await screen.findByText("No questions available for this case."),
    ).toBeInTheDocument();
  });

  it("surfaces the error message when loading fails", async () => {
    vi.mocked(questionsApi.getYoungerByCaseFileId).mockRejectedValue(
      new Error("Network down"),
    );
    renderPage({ countryId: "1", caseFileId: "5" });

    expect(await screen.findByText("Network down")).toBeInTheDocument();
  });

  it("falls back to a generic message when the error has no message", async () => {
    vi.mocked(questionsApi.getYoungerByCaseFileId).mockRejectedValue({});
    renderPage({ countryId: "1", caseFileId: "5" });

    expect(
      await screen.findByText("Failed to load questions."),
    ).toBeInTheDocument();
  });
});