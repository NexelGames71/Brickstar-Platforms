import { describe, it, expect } from "vitest";
import { cn, isValidExternalUrl, formatDate } from "../lib/utils";

describe("Utility Functions", () => {
  it("cn merges classes correctly", () => {
    expect(cn("base-class", false && "hidden", "active")).toBe("base-class active");
  });

  it("isValidExternalUrl validates protocols strictly", () => {
    expect(isValidExternalUrl("https://brickstargames.com")).toBe(true);
    expect(isValidExternalUrl("http://localhost:3000")).toBe(true);
    expect(isValidExternalUrl("javascript:alert(1)")).toBe(false);
    expect(isValidExternalUrl("ftp://files.example.com")).toBe(false);
    expect(isValidExternalUrl("not-a-valid-url")).toBe(false);
  });

  it("formatDate formats dates to localized string", () => {
    const formatted = formatDate("2025-11-20T12:00:00Z");
    expect(formatted).toContain("2025");
    expect(formatted).toContain("November");
  });
});
