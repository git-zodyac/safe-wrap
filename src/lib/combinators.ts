import { wrapError } from "./result";
import type { iWrapped } from "./types";

export function andThen<T, U, EIn extends Error, EOut extends Error = EIn>(
  w: iWrapped<T, EIn>,
  fn: (value: T) => iWrapped<U, EOut>,
): iWrapped<U, EIn | EOut> {
  if (w.error !== null) return wrapError<EIn | EOut>(w.error);
  return fn(w.result as T);
}

export async function andThenAsync<T, U, EIn extends Error, EOut extends Error = EIn>(
  w: iWrapped<T, EIn> | Promise<iWrapped<T, EIn>>,
  fn: (value: T) => Promise<iWrapped<U, EOut>>,
): Promise<iWrapped<U, EIn | EOut>> {
  const resolved = await w;
  if (resolved.error !== null) return wrapError<EIn | EOut>(resolved.error);
  return fn(resolved.result as T);
}
