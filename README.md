# @zodyac/safe-wrap

[![npm version](https://img.shields.io/npm/v/@zodyac/safe-wrap.svg)](https://www.npmjs.com/package/@zodyac/safe-wrap)
[![npm downloads](https://img.shields.io/npm/dm/@zodyac/safe-wrap.svg)](https://www.npmjs.com/package/@zodyac/safe-wrap)
[![minzipped size](https://img.shields.io/bundlephobia/minzip/@zodyac/safe-wrap.svg)](https://bundlephobia.com/package/@zodyac/safe-wrap)
[![types](https://img.shields.io/npm/types/@zodyac/safe-wrap.svg)](https://www.npmjs.com/package/@zodyac/safe-wrap)
[![license](https://img.shields.io/npm/l/@zodyac/safe-wrap.svg)](./LICENSE)

Type-safe `Result` wrapping for sync & async TypeScript — turn throwing code into
a discriminated `{ result, error }` union, with combinators, retry and timeout.
No exceptions to forget, no `any` from a `catch`.

```bash
npm i @zodyac/safe-wrap
```

## Why

`try/catch` loses the error type (`catch (e)` is `unknown`) and lets failures
escape silently. `safe-wrap` makes the failure a value you must handle:

```ts
import { wrapAsync } from '@zodyac/safe-wrap';

const { result, error } = await wrapAsync(() => fetch('/api').then((r) => r.json()));
if (error) return handle(error); // error: Error, narrowed
use(result); // result: non-null, narrowed
```

## API

**Wrap** — run code, capture throw as a value:

- `wrapSync(fn)` / `wrapAsync(fn)` → `iWrapped<T>` = `{ result: T, error: null } | { result: null, error: Err }`.
- `wrapResult(value)` / `wrapError(err)` — construct a wrapped value directly.
- `unwrapResult(wrapped)` — throw the error or return the result (escape hatch).

**Status** — for `void`/side-effecting calls where you only care if it failed:

- `wrapStatus(fn)` / `wrapAsyncStatus(fn)` → `iWrappedStatus` = `{ result: 'success', error: null } | { result: 'error', error: Err }`.
- `success` / `wrapSuccess()` / `wrapErrorStatus(err)` / `unwrapStatus(s)`.

**Combine** — chain without unwrapping:

- `andThen(wrapped, fn)` / `andThenAsync(wrapped, fn)` — map the success branch, short-circuit on error.

**Retry & timeout:**

- `wrapRetry(fn, opts)` / `wrapRetryIf(fn, predicate, opts)` / `retryDelay(...)`.
- `withTimeout(promise, ms)` — rejects with `TimeoutError` past the deadline.

**Types:** `iWrapped`, `iWrappedResult`, `iWrappedError`, `iWrappedStatus`, `iWrappedSuccess`, `iWrappedErrorStatus`.

## Develop

```bash
bun install
bun run build       # tsup → dist (esm + cjs + d.ts)
bun run test        # vitest
bun run lint        # biome
bun run typecheck   # tsc --noEmit
```

## License

MIT
