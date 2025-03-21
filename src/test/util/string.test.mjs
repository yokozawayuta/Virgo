import { describe, test, expect } from "@jest/globals";

import { toCamelize, arrayToString } from "../../util/string.js";

describe("toCamelize", () => {
  test("should convert first letter of each word to uppercase", () => {
    expect(toCamelize("hello world")).toBe("Hello World");
    expect(toCamelize("jest test case")).toBe("Jest Test Case");
  });
});

describe("arrayToString", () => {
  test("should convert an array of strings to a single string", () => {
    expect(arrayToString(["hello", "world"])).toBe("hello,world");
    expect(arrayToString(["a", "b", "c"])).toBe("a,b,c");
  });
});
