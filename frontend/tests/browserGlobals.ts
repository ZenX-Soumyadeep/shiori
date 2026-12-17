/** Install browser doubles only for the lifetime of the test that owns them. */
export function installBrowserGlobals(values: Record<string, unknown>): () => void {
  const descriptors = Object.entries(values).map(([key, value]) => {
    const original = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, {
      configurable: true,
      writable: true,
      value,
    });
    return [key, original] as const;
  });

  return () => {
    for (const [key, descriptor] of descriptors) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else Reflect.deleteProperty(globalThis, key);
    }
  };
}
