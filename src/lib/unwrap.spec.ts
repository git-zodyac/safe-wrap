import { describe, expect, it } from "vitest";
import { unwrapResult } from "./unwrap";

describe("unwrapResult", () => {
  it("should return result when no error", () => {
    const wrapped = { error: null, result: "success" };
    const result = unwrapResult(wrapped);

    expect(result).toBe("success");
  });

  it("should throw error when error exists", () => {
    const error = new Error("Test error");
    const wrapped = { error, result: null };

    expect(() => unwrapResult(wrapped)).toThrow(error);
  });

  it("should handle different result types", () => {
    const numberWrapped = { error: null, result: 42 };
    const objectWrapped = { error: null, result: { id: 1, name: "test" } };
    const arrayWrapped = { error: null, result: [1, 2, 3] };

    expect(unwrapResult(numberWrapped)).toBe(42);
    expect(unwrapResult(objectWrapped)).toEqual({ id: 1, name: "test" });
    expect(unwrapResult(arrayWrapped)).toEqual([1, 2, 3]);
  });

  it("should throw custom error types", () => {
    class ValidationError extends Error {
      constructor(
        message: string,
        public field: string,
      ) {
        super(message);
        this.name = "ValidationError";
      }
    }

    const error = new ValidationError("Invalid field", "email");
    const wrapped = { error, result: null };

    expect(() => unwrapResult(wrapped)).toThrow(ValidationError);
    expect(() => unwrapResult(wrapped)).toThrow("Invalid field");
  });
});
