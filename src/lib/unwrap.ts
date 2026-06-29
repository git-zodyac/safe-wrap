import type { iWrapped } from "./types";

export function unwrapResult<T, Err extends Error = Error>(result: iWrapped<T, Err>): T {
  if (result.error) throw result.error;
  return result.result as T;
}
