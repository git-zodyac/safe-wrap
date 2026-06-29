import type { iWrappedError, iWrappedResult } from "./types";

export function wrapResult<T>(res: T): iWrappedResult<T> {
  return {
    error: null,
    result: res,
  };
}

export function wrapError<Err extends Error = Error>(e: Err): iWrappedError<Err> {
  return {
    result: null,
    error: e,
  };
}
