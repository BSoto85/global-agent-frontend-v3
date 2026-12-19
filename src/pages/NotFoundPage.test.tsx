import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import NotFoundPage from "./NotFoundPage";

describe("NotFoundPage", () => {
  it("shows the 404 message, cat image, and a link back home", () => {
    render(
      <MemoryRouter>
        <NotFoundPage />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole("heading", { name: "Oops, Meow! Nothing here Sherlock!" }),
    ).toBeInTheDocument();
    expect(screen.getByAltText("Detective Cat")).toBeInTheDocument();

    const link = screen.getByRole("link", { name: "Back to Global Agent" });
    expect(link).toHaveAttribute("href", "/");
  });
});