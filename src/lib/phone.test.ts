import { describe, expect, it } from "vitest";
import { normalizePhone } from "./phone";

describe("normalizePhone", () => {
  it("accepte un numéro local", () => {
    expect(normalizePhone("+226", "70 12 34 56")).toBe("+22670123456");
  });
  it("accepte +indicatif et 00indicatif", () => {
    expect(normalizePhone("+226", "+226 70123456")).toBe("+22670123456");
    expect(normalizePhone("+226", "00226 70123456")).toBe("+22670123456");
  });
  it("rejette un autre indicatif, des lettres ou un numéro trop court", () => {
    expect(normalizePhone("+226", "+225 0701234567")).toBeNull();
    expect(normalizePhone("+226", "abc")).toBeNull();
    expect(normalizePhone("+226", "123")).toBeNull();
  });
});
