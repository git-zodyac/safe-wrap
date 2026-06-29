import type { iWrapped } from "./types";

export function wrapSync<T, Err extends Error = Error>(fn: () => T): iWrapped<T, Err> {
  try {
    const result = fn();
    return { error: null, result };
  } catch (error) {
    return {
      error: error as Err,
      result: null,
    };
  }
}

export async function wrapAsync<T, Err extends Error = Error>(
  promise: PromiseLike<T> | (() => Promise<T>),
): Promise<iWrapped<T, Err>> {
  try {
    const result = await (typeof promise === "function" ? promise() : promise);
    return { error: null, result };
  } catch (error) {
    return { error: error as Err, result: null };
  }
}
