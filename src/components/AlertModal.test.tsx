import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import AlertModal from "./AlertModal";

function renderModal(props: Partial<React.ComponentProps<typeof AlertModal>> = {}) {
  const onClose = vi.fn();
  render(
    <MemoryRouter>
      <AlertModal
        isOpen={true}
        onClose={onClose}
        countryId="7"
        caseFileArticleId={42}
        {...props}
      />
    </MemoryRouter>,
  );
  return { onClose };
}

describe("AlertModal", () => {
  it("renders nothing when isOpen is false", () => {
    renderModal({ isOpen: false });
    expect(screen.queryByText(/read the case file\?/i)).not.toBeInTheDocument();
  });

  it("renders the prompt, instructions and a link built from the ids", () => {
    renderModal();

    expect(
      screen.getByRole("heading", { name: /read the case file\?/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/have you reviewed the details/i)).toBeInTheDocument();
    expect(
      screen.getByText(/won't be able to go back once you start/i),
    ).toBeInTheDocument();

    const link = screen.getByRole("link", { name: /collect evidence/i });
    expect(link).toHaveAttribute(
      "href",
      "/countries/7/case_files/42/questions",
    );
  });

  it("calls onClose when Close is clicked", () => {
    const { onClose } = renderModal();
    fireEvent.click(screen.getByRole("button", { name: /close/i }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
