import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

describe("api client", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.stubEnv("VITE_BASE_URL", "http://api.test");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  const stubFetch = (impl: (...args: unknown[]) => unknown) => {
    const fetchMock = vi.fn(impl);
    vi.stubGlobal("fetch", fetchMock);
    return fetchMock;
  };

  it("get sends JSON content type and returns the parsed body", async () => {
    const fetchMock = stubFetch(async () => ({
      ok: true,
      json: async () => ({ hello: "world" }),
    }));
    const { api } = await import("./client");

    const result = await api.get<{ hello: string }>("/api/x");

    expect(result).toEqual({ hello: "world" });
    expect(fetchMock).toHaveBeenCalledWith("http://api.test/api/x", {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });
  });

  it("get attaches a bearer token when provided", async () => {
    const fetchMock = stubFetch(async () => ({
      ok: true,
      json: async () => ({}),
    }));
    const { api } = await import("./client");

    await api.get("/api/x", "tok123");

    expect(fetchMock).toHaveBeenCalledWith("http://api.test/api/x", {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer tok123",
      },
    });
  });

  it("post stringifies the body", async () => {
    const fetchMock = stubFetch(async () => ({
      ok: true,
      json: async () => ({ id: 1 }),
    }));
    const { api } = await import("./client");

    await api.post("/api/x", { a: 1 });

    expect(fetchMock).toHaveBeenCalledWith("http://api.test/api/x", {
      method: "POST",
      body: '{"a":1}',
      headers: { "Content-Type": "application/json" },
    });
  });

  it("put stringifies the body and sends the token", async () => {
    const fetchMock = stubFetch(async () => ({
      ok: true,
      json: async () => ({ id: 1 }),
    }));
    const { api } = await import("./client");

    await api.put("/api/x", { b: 2 }, "tok");

    expect(fetchMock).toHaveBeenCalledWith("http://api.test/api/x", {
      method: "PUT",
      body: '{"b":2}',
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer tok",
      },
    });
  });

  it("throws a descriptive error on non-OK responses", async () => {
    stubFetch(async () => ({
      ok: false,
      status: 500,
      text: async () => "boom",
    }));
    const { api } = await import("./client");

    await expect(api.get("/api/x")).rejects.toThrow("API Error 500: boom");
  });
});