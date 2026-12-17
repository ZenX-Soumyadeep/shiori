import { expect, test } from "bun:test";
import { installBrowserGlobals } from "./browserGlobals";

test("browser globals restore nested descriptor ownership and remove absent properties", () => {
  const key = "__shioriBrowserFixtureProbe";
  const descriptor = { configurable: true, enumerable: false, get: () => "original" };
  Object.defineProperty(globalThis, key, descriptor);
  const restore = installBrowserGlobals({ [key]: "outer" });

  try {
    const restoreInner = installBrowserGlobals({ [key]: "inner", [key + "New"]: true });
    try {
      expect(Object.getOwnPropertyDescriptor(globalThis, key)?.writable).toBe(true);
      expect(Reflect.get(globalThis, key)).toBe("inner");
    } finally {
      restoreInner();
    }
    expect(Reflect.get(globalThis, key)).toBe("outer");
    expect(Object.hasOwn(globalThis, key + "New")).toBe(false);
  } finally {
    restore();
    expect(Object.getOwnPropertyDescriptor(globalThis, key)).toEqual(descriptor);
    Reflect.deleteProperty(globalThis, key);
  }
});
