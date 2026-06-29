import { describe, expect, it, vi } from "vitest";
import { andThen, andThenAsync } from "./combinators";
import { wrapError, wrapResult } from "./result";
import type { iWrapped } from "./types";

class FirstError extends Error {
  public readonly tag = "first" as const;
}
class SecondError extends Error {
  public readonly tag = "second" as const;
}

describe("andThen", () => {
  it("invokes fn with the result when the input is ok", () => {
    const fn = vi.fn((n: number) => wrapResult(n * 2));
    const out = andThen(wrapResult(21), fn);

    expect(fn).toHaveBeenCalledWith(21);
    expect(out).toEqual({ result: 42, error: null });
  });

  it("skips fn and propagates the original error when input is err", () => {
    const err = new FirstError("boom");
    const fn = vi.fn();

    const out = andThen<number, string, FirstError, SecondError>(wrapError(err), fn);

    expect(fn).not.toHaveBeenCalled();
    expect(out.error).toBe(err);
    expect(out.result).toBeNull();
  });

  it("returns fn-produced error verbatim when fn fails", () => {
    const downstream = new SecondError("downstream");
    const out = andThen<number, string, FirstError, SecondError>(wrapResult(1), () =>
      wrapError(downstream),
    );

    expect(out.error).toBe(downstream);
  });

  it("preserves narrowed result type when fn changes the result type", () => {
    const out = andThen(wrapResult<number>(5), (n) => wrapResult(`n=${n}`));

    if (out.error) throw new Error("expected ok");
    expect(out.result).toBe("n=5");
  });

  it("allows fn to produce a different error type than the input", () => {
    const out = andThen<number, number, FirstError, SecondError>(wrapResult(1), (n) =>
      n > 0 ? wrapError(new SecondError("positive!")) : wrapResult(n),
    );

    expect(out.error).toBeInstanceOf(SecondError);
  });

  it("chains across multiple steps, short-circuiting on the first error", () => {
    const step1 = vi.fn((n: number): iWrapped<number, FirstError> => wrapResult(n + 1));
    const step2 = vi.fn(
      (_: number): iWrapped<number, FirstError> => wrapError(new FirstError("stop")),
    );
    const step3 = vi.fn((n: number): iWrapped<number, FirstError> => wrapResult(n * 10));

    const out = andThen(andThen(andThen(wrapResult(0), step1), step2), step3);

    expect(step1).toHaveBeenCalledTimes(1);
    expect(step2).toHaveBeenCalledTimes(1);
    expect(step3).not.toHaveBeenCalled();
    expect(out.error).toBeInstanceOf(FirstError);
  });
});

describe("andThenAsync", () => {
  it("invokes fn with the result when input is ok", async () => {
    const fn = vi.fn(async (n: number) => wrapResult(n.toString()));
    const out = await andThenAsync(wrapResult(7), fn);

    expect(fn).toHaveBeenCalledWith(7);
    expect(out).toEqual({ result: "7", error: null });
  });

  it("skips fn when input is err", async () => {
    const err = new FirstError("boom");
    const fn = vi.fn();

    const out = await andThenAsync<number, string, FirstError, SecondError>(
      wrapError(err),
      fn,
    );

    expect(fn).not.toHaveBeenCalled();
    expect(out.error).toBe(err);
  });

  it("awaits an input promise before deciding which branch to take", async () => {
    const inputPromise = Promise.resolve(wrapResult(3));
    const out = await andThenAsync(inputPromise, async (n) => wrapResult(n * n));

    expect(out).toEqual({ result: 9, error: null });
  });

  it("propagates errors that arrive via an awaited input promise", async () => {
    const err = new FirstError("async-input-err");
    const fn = vi.fn();

    const out = await andThenAsync<number, string, FirstError, SecondError>(
      Promise.resolve(wrapError(err)),
      fn,
    );

    expect(fn).not.toHaveBeenCalled();
    expect(out.error).toBe(err);
  });

  it("returns fn-produced errors verbatim", async () => {
    const downstream = new SecondError("downstream");
    const out = await andThenAsync<number, string, FirstError, SecondError>(
      wrapResult(1),
      async () => wrapError(downstream),
    );

    expect(out.error).toBe(downstream);
  });

  it("rejects when fn throws", async () => {
    // andThenAsync only catches errors that fn returns via the wrap envelope.
    // Throws bubble up — the caller is expected to use wrapAsync(fn) inside
    // the chain if they want exception handling. Lock this in as the contract.
    await expect(
      andThenAsync(wrapResult(1), async () => {
        throw new Error("unhandled");
      }),
    ).rejects.toThrow(/unhandled/);
  });

  it("chains across mixed sync/async steps without await ceremony", async () => {
    const step1 = vi.fn(async (n: number) => wrapResult(n + 1));
    const step2 = vi.fn(async (n: number) => wrapResult(n * 2));
    const out = await andThenAsync(andThenAsync(wrapResult(10), step1), step2);

    expect(step1).toHaveBeenCalledWith(10);
    expect(step2).toHaveBeenCalledWith(11);
    expect(out).toEqual({ result: 22, error: null });
  });
});
