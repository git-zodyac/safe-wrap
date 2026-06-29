import type { iWrapped, iWrappedError, iWrappedResult } from "./types";
import { wrapAsync } from "./wrap";

export async function wrapRetry<T, Err extends Error = Error>(
  fn: () => Promise<T>,
  retries: number,
  delayFn: (attempt: number) => Promise<void>,
): Promise<iWrapped<T, Err>> {
  let outError: Err | null = null;
  for (let i = 0; i < retries; i++) {
    const { error, result } = await wrapAsync<T, Err>(fn);
    if (!error) return { result, error: null } as iWrappedResult<T>;

    outError = error;

    if (i < retries - 1) await delayFn(i);
  }

  return {
    error: outError ?? new Error("Max retries reached error"),
    result: null,
  } as iWrappedError<Err>;
}

export async function wrapRetryIf<T, Err extends Error = Error>(
  fn: () => Promise<T>,
  retries: number,
  delayFn: (attempt: number) => Promise<void>,
  shouldRetry: (error: Err, attempt: number) => boolean,
): Promise<iWrapped<T, Err>> {
  let outError: Err | null = null;
  for (let i = 0; i < retries; i++) {
    const { error, result } = await wrapAsync<T, Err>(fn);
    if (!error) return { result, error: null } as iWrappedResult<T>;

    outError = error;
    if (!shouldRetry(error, i)) break;

    if (i < retries - 1) await delayFn(i);
  }

  return {
    error: outError ?? new Error("Max retries reached error"),
    result: null,
  } as iWrappedError<Err>;
}

export function retryDelay(delayMs: number): (attempt: number) => Promise<void> {
  return () => new Promise((r) => setTimeout(r, delayMs));
}
