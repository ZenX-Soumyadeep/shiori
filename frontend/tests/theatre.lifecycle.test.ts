import { describe, expect, test } from "bun:test";
import { createFrameScheduler } from "../src/features/landing/theatre/useTheatreScroll";

describe("theatre frame scheduler", () => {
  test("coalesces scroll work into one frame", () => {
    let nextHandle = 0;
    const pending = new Map<number, FrameRequestCallback>();
    let renders = 0;
    const scheduler = createFrameScheduler(
      () => { renders += 1; },
      (callback) => {
        const handle = ++nextHandle;
        pending.set(handle, callback);
        return handle;
      },
      (handle) => pending.delete(handle),
    );

    scheduler.schedule();
    scheduler.schedule();
    scheduler.schedule();
    expect(pending.size).toBe(1);
    const firstFrame = pending.get(1);
    pending.delete(1);
    firstFrame?.(16);
    expect(renders).toBe(1);
    expect(pending.size).toBe(0);
    scheduler.dispose();
  });

  test("pauses, resumes and cancels a queued frame during unmount cleanup", () => {
    let nextHandle = 0;
    const pending = new Map<number, FrameRequestCallback>();
    const cancelled: number[] = [];
    let renders = 0;
    const scheduler = createFrameScheduler(
      () => { renders += 1; },
      (callback) => {
        const handle = ++nextHandle;
        pending.set(handle, callback);
        return handle;
      },
      (handle) => {
        cancelled.push(handle);
        pending.delete(handle);
      },
    );

    scheduler.schedule();
    scheduler.pause();
    expect(cancelled).toEqual([1]);
    scheduler.schedule();
    expect(pending.size).toBe(0);
    scheduler.resume();
    expect(pending.size).toBe(1);
    scheduler.dispose();
    expect(cancelled).toEqual([1, 2]);
    pending.get(2)?.(32);
    expect(renders).toBe(0);
  });
});
