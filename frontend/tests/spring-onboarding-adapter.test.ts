import { afterEach, describe, expect, test } from "bun:test";
import { createSpringAuthAdapter } from "../src/features/auth/springAuthAdapter";
import { createPreferences } from "../src/features/onboarding/onboarding.model";

const originalDocument = Object.getOwnPropertyDescriptor(globalThis, "document");
afterEach(() => {
  if (originalDocument) Object.defineProperty(globalThis, "document", originalDocument);
  else Reflect.deleteProperty(globalThis, "document");
});

describe("Spring onboarding adapter", () => {
  test("loads, saves and completes through same-origin session requests", async () => {
    Object.defineProperty(globalThis, "document", { configurable: true, value: { cookie: "XSRF-TOKEN=raw%2Btoken" } });
    const calls: Array<{ url: string; init?: RequestInit }> = [];
    const snapshot = { userId: "12", preferences: { ...createPreferences(), onboardingComplete: true } };
    const adapter = createSpringAuthAdapter((async (input, init) => {
      const url = String(input); calls.push({ url, init });
      if (url.endsWith("/csrf")) return Response.json({ headerName: "X-XSRF-TOKEN", token: "masked" });
      if (init?.method === "GET") return Response.json({ userId: "12", preferences: createPreferences() });
      return Response.json(snapshot);
    }) as typeof fetch);

    expect(await adapter.load("12", new AbortController().signal)).toMatchObject({ userId: "12" });
    await adapter.saveDraft("12", createPreferences(), new AbortController().signal);
    await adapter.complete("12", createPreferences(), new AbortController().signal);

    expect(calls.map((call) => call.url)).toEqual([
      "/api/onboarding/preferences",
      "/api/auth/csrf", "/api/onboarding/preferences",
      "/api/auth/csrf", "/api/onboarding/preferences/complete",
    ]);
    expect(calls.every((call) => call.init?.credentials === "include")).toBe(true);
    expect(calls[0]?.url).not.toContain("12");
    expect(calls[2]?.init?.method).toBe("PUT");
    expect(calls[4]?.init?.method).toBe("POST");
    expect(new Headers(calls[2]?.init?.headers).get("X-XSRF-TOKEN")).toBe("raw+token");
    expect(JSON.parse(String(calls[2]?.init?.body))).not.toHaveProperty("userId");
  });
});
