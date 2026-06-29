export class TimeoutError extends Error {
  public readonly ms: number;
  constructor(ms: number, message?: string) {
    super(message ?? `Operation timed out after ${ms}ms`);
    this.name = "TimeoutError";
    this.ms = ms;
  }
}

// Races `promise` against an `ms` deadline. Rejects with TimeoutError if the
// deadline wins. The losing promise is NOT cancelled (Promise.race can't) — the
// caller decides what to do after (e.g. force-exit). The timer is always cleared
// once the race settles, so it never holds the event loop open.
export function withTimeout<T>(
  promise: PromiseLike<T>,
  ms: number,
  message?: string,
): Promise<T> {
  let timer!: ReturnType<typeof setTimeout>;
  const deadline = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new TimeoutError(ms, message)), ms);
  });
  return Promise.race([promise, deadline]).finally(() =>
    clearTimeout(timer),
  ) as Promise<T>;
}
