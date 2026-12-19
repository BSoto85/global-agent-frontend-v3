import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import About from "./About";

describe("About", () => {
  it("renders the page heading", () => {
    render(<About />);
    expect(
      screen.getByRole("heading", { level: 1, name: /about me/i }),
    ).toBeInTheDocument();
  });

  it("renders each developer's card with name, photo and social links", () => {
    const { container } = render(<About />);

    const devHeading = screen.getByRole("heading", {
      level: 2,
      name: "Brenda",
    });
    expect(devHeading).toBeInTheDocument();

    const photo = screen.getByAltText("Brenda");
    expect(photo).toBeInTheDocument();
    expect(photo).toHaveAttribute(
      "src",
      "https://res.cloudinary.com/dgifdj6nx/image/upload/v1711388131/TeaWhips-Brenda_ybojtq.jpg",
    );

    const links = screen.getAllByRole("link");
    expect(links).toHaveLength(2);
    expect(links[0]).toHaveAttribute(
      "href",
      "https://www.linkedin.com/in/brendasotoct/",
    );
    expect(links[0]).toHaveAttribute("target", "_blank");
    expect(links[0]).toHaveAttribute("rel", "noopener noreferrer");
    expect(links[1]).toHaveAttribute("href", "https://github.com/BSoto85");
    expect(links[1]).toHaveAttribute("target", "_blank");
    expect(links[1]).toHaveAttribute("rel", "noopener noreferrer");

    expect(container.querySelectorAll(".grid > div")).toHaveLength(1);
  });
});
