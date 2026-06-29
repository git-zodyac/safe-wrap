import { describe, expect, it } from "vitest";
import { wrapAsync, wrapSync } from "./wrap";

describe("wrapSync", () => {
  it("should return result for successful execution", () => {
    const fn = () => "success";
    const result = wrapSync(fn);

    expect(result).toEqual({ error: null, result: "success" });
  });

  it("should return error for failed execution", () => {
    const error = new Error("Test error");
    const fn = () => {
      throw error;
    };
    const result = wrapSync(fn);

    expect(result).toEqual({ error, result: null });
  });

  it("should handle custom error types", () => {
    class CustomError extends Error {
      constructor(
        message: string,
        public code: number,
      ) {
        super(message);
        this.name = "CustomError";
      }
    }

    const error = new CustomError("Custom error", 500);
    const fn = () => {
      throw error;
    };
    const result = wrapSync<string, CustomError>(fn);

    expect(result.error).toBeInstanceOf(CustomError);
    expect(result.error?.code).toBe(500);
    expect(result.result).toBeNull();
  });

  it("should handle functions returning different types", () => {
    const numberFn = () => 42;
    const objectFn = () => ({ id: 1, name: "test" });
    const arrayFn = () => [1, 2, 3];

    expect(wrapSync(numberFn)).toEqual({ error: null, result: 42 });
    expect(wrapSync(objectFn)).toEqual({
      error: null,
      result: { id: 1, name: "test" },
    });
    expect(wrapSync(arrayFn)).toEqual({ error: null, result: [1, 2, 3] });
  });
});

describe("wrapAsync", () => {
  it("should return result for successful promise", async () => {
    const promise = Promise.resolve("success");
    const result = await wrapAsync(promise);

    expect(result).toEqual({ error: null, result: "success" });
  });

  it("should return error for rejected promise", async () => {
    const error = new Error("Test error");
    const promise = Promise.reject(error);
    const result = await wrapAsync(promise);

    expect(result).toEqual({ error, result: null });
  });

  it("should handle async function input", async () => {
    const asyncFn = async () => "async success";
    const result = await wrapAsync(asyncFn);

    expect(result).toEqual({ error: null, result: "async success" });
  });

  it("should handle async function that throws", async () => {
    const error = new Error("Async error");
    const asyncFn = async () => {
      throw error;
    };
    const result = await wrapAsync(asyncFn);

    expect(result).toEqual({ error, result: null });
  });

  it("should handle custom error types with promises", async () => {
    class NetworkError extends Error {
      constructor(
        message: string,
        public status: number,
      ) {
        super(message);
        this.name = "NetworkError";
      }
    }

    const error = new NetworkError("Network failed", 404);
    const promise = Promise.reject(error);
    const result = await wrapAsync<string, NetworkError>(promise);

    expect(result.error).toBeInstanceOf(NetworkError);
    expect(result.error?.status).toBe(404);
    expect(result.result).toBeNull();
  });

  it("should handle different return types", async () => {
    const numberPromise = Promise.resolve(42);
    const objectPromise = Promise.resolve({ id: 1, name: "test" });
    const arrayPromise = Promise.resolve([1, 2, 3]);

    expect(await wrapAsync(numberPromise)).toEqual({ error: null, result: 42 });
    expect(await wrapAsync(objectPromise)).toEqual({
      error: null,
      result: { id: 1, name: "test" },
    });
    expect(await wrapAsync(arrayPromise)).toEqual({
      error: null,
      result: [1, 2, 3],
    });
  });
});
