import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TimeoutError, withTimeout } from "./timeout";

describe("withTimeout", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("resolves with the value when the promise settles before the deadline", async () => {
    await expect(withTimeout(Promise.resolve("ok"), 1000)).resolves.toBe("ok");
  });

  it("rejects with a TimeoutError when the deadline wins", async () => {
    const raced = withTimeout(new Promise<string>(() => undefined), 1000);
    const expectation = expect(raced).rejects.toBeInstanceOf(TimeoutError);
    await vi.advanceTimersByTimeAsync(1000);
    await expectation;
  });

  it("propagates the underlying rejection (not a TimeoutError) when the promise rejects first", async () => {
    await expect(withTimeout(Promise.reject(new Error("boom")), 1000)).rejects.toThrow(
      "boom",
    );
  });

  it("clears the timer once the race settles", async () => {
    const clearSpy = vi.spyOn(globalThis, "clearTimeout");
    await withTimeout(Promise.resolve("ok"), 1000);
    expect(clearSpy).toHaveBeenCalled();
  });
});
