import { beforeEach, describe, expect, it, vi } from "vitest";

const mockRender = vi.fn();
vi.mock("react-dom/client", () => ({
  createRoot: vi.fn(() => ({ render: mockRender })),
}));

describe("main entry point", () => {
  beforeEach(() => {
    document.body.innerHTML = '<div id="root"></div>';
    vi.resetModules();
  });

  it("mounts the provider tree into #root", async () => {
    await import("./main");

    const { createRoot } = await import("react-dom/client");
    expect(createRoot).toHaveBeenCalledTimes(1);
    expect(createRoot).toHaveBeenCalledWith(document.getElementById("root"));
    expect(mockRender).toHaveBeenCalledTimes(1);
  });
});