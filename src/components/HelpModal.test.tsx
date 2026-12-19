import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import HelpModal from "./HelpModal";

function renderModal(isOpen: boolean, onClose = vi.fn()) {
  render(<HelpModal isOpen={isOpen} onClose={onClose} />);
  return { onClose };
}

describe("HelpModal", () => {
  it("renders nothing when isOpen is false", () => {
    renderModal(false);
    expect(screen.queryByText(/how to play/i)).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "X" })).not.toBeInTheDocument();
  });

  it("renders the instructions when open", () => {
    renderModal(true);
    expect(
      screen.getByRole("heading", { level: 2, name: /how to play/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/pick a country/i)).toBeInTheDocument();
    expect(screen.getByText(/select your case/i)).toBeInTheDocument();
    expect(screen.getByText(/read the case brief/i)).toBeInTheDocument();
    expect(screen.getByText(/answer questions/i)).toBeInTheDocument();
    expect(screen.getByText(/see how you did/i)).toBeInTheDocument();
  });

  it("calls onClose when the X button is clicked", () => {
    const { onClose } = renderModal(true);
    fireEvent.click(screen.getByRole("button", { name: "X" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
