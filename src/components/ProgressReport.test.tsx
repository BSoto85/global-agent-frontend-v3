import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { Stats } from "@/types";
import ProgressReport from "./ProgressReport";

function stats(overrides: Partial<Stats> = {}): Stats {
  return {
    id: 1,
    xp: 500,
    gamesPlayed: 12,
    questionsCorrect: 30,
    questionsWrong: 6,
    userId: 3,
    ...overrides,
  };
}

describe("ProgressReport", () => {
  it("shows the current rank and progress toward the next rank", () => {
    render(<ProgressReport currentStats={stats({ xp: 500 })} />);

    expect(screen.getByText(/rank:/i)).toBeInTheDocument();
    expect(screen.getByText("Rookie Detective")).toBeInTheDocument();
    expect(screen.getByText(/500\/1000 XP/i)).toBeInTheDocument();
    expect(screen.getByText(/earn 500 more xp to level up/i)).toBeInTheDocument();
  });

  it("keeps the top rank as the reference when there is no next rank", () => {
    render(<ProgressReport currentStats={stats({ xp: 4200 })} />);

    expect(screen.getByText("Master Sleuth")).toBeInTheDocument();
    expect(screen.getByText(/4200\/4000 XP/i)).toBeInTheDocument();
    expect(screen.getByText(/earn -200 more xp to level up/i)).toBeInTheDocument();
  });

  it("renders the gameplay statistics", () => {
    render(
      <ProgressReport
        currentStats={stats({ gamesPlayed: 7, questionsCorrect: 21, questionsWrong: 4 })}
      />,
    );

    expect(screen.getByText("7")).toBeInTheDocument();
    expect(screen.getByText("Games Played")).toBeInTheDocument();
    expect(screen.getByText("21")).toBeInTheDocument();
    expect(screen.getByText("Correct")).toBeInTheDocument();
    expect(screen.getByText("4")).toBeInTheDocument();
    expect(screen.getByText("Wrong")).toBeInTheDocument();
  });
});
