import type { iWrappedErrorStatus, iWrappedStatus, iWrappedSuccess } from "./types";

export const success: iWrappedSuccess = { result: "success", error: null };
export function wrapSuccess(): iWrappedSuccess {
  return success;
}

export function wrapErrorStatus<Err extends Error = Error>(
  error: Err,
): iWrappedErrorStatus<Err> {
  return { result: "error", error };
}

export function unwrapStatus<Err extends Error = Error>(res: iWrappedStatus<Err>): void {
  if (res.error) throw res.error;
}

export function wrapStatus<Err extends Error = Error>(
  fn: () => void,
): iWrappedStatus<Err> {
  try {
    fn();
    return wrapSuccess();
  } catch (err) {
    return wrapErrorStatus<Err>(err as Err);
  }
}

export async function wrapAsyncStatus<Err extends Error = Error>(
  fn: () => Promise<void>,
): Promise<iWrappedStatus<Err>> {
  try {
    await fn();
    return wrapSuccess();
  } catch (err) {
    return wrapErrorStatus<Err>(err as Err);
  }
}
