import { render, screen, fireEvent } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import UploadWidget from "./UploadWidget";

type WidgetCallback = (error: unknown, result: unknown) => void;

describe("UploadWidget", () => {
  let openWidget: ReturnType<typeof vi.fn>;
  let createUploadWidget: ReturnType<typeof vi.fn>;
  let widgetCallback: WidgetCallback;

  beforeEach(() => {
    openWidget = vi.fn();
    widgetCallback = vi.fn();
    createUploadWidget = vi.fn(
      (_config: unknown, callback: WidgetCallback) => {
        widgetCallback = callback;
        return { open: openWidget };
      },
    );
    (window as unknown as { cloudinary: unknown }).cloudinary = {
      createUploadWidget,
    };
  });

  it("creates the cloudinary widget with the expected config", () => {
    render(<UploadWidget setImageURL={vi.fn()} />);

    expect(createUploadWidget).toHaveBeenCalledWith(
      { cloudName: "dhexjuuzd", uploadPreset: "upload-image" },
      expect.any(Function),
    );
  });

  it("opens the widget when the button is clicked", () => {
    render(<UploadWidget setImageURL={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: /add image/i }));
    expect(openWidget).toHaveBeenCalledTimes(1);
  });

  it("calls setImageURL with the secure url on a success event", () => {
    const setImageURL = vi.fn();
    render(<UploadWidget setImageURL={setImageURL} />);

    widgetCallback(null, {
      event: "success",
      info: { secure_url: "https://cdn.example.com/photo.png" },
    });

    expect(setImageURL).toHaveBeenCalledWith("https://cdn.example.com/photo.png");
  });

  it("logs the error when the widget callback reports an error", () => {
    const consoleError = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});
    const setImageURL = vi.fn();
    render(<UploadWidget setImageURL={setImageURL} />);

    widgetCallback(new Error("upload exploded"), null);

    expect(consoleError).toHaveBeenCalledWith(
      "Error uploading image:",
      expect.any(Error),
    );
    expect(setImageURL).not.toHaveBeenCalled();
    consoleError.mockRestore();
  });

  it("ignores callbacks with no result or a non-success event", () => {
    const consoleError = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});
    const setImageURL = vi.fn();
    render(<UploadWidget setImageURL={setImageURL} />);

    widgetCallback(null, null);
    widgetCallback(null, { event: "progress" });

    expect(setImageURL).not.toHaveBeenCalled();
    expect(consoleError).not.toHaveBeenCalled();
    consoleError.mockRestore();
  });
});
