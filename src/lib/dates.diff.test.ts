import { describe, expect, it } from "vitest";
import { diffDays } from "./dates";

describe("diffDays", () => {
  it("counts days across month and year boundaries", () => {
    expect(diffDays("2026-11-25", "2026-11-26")).toBe(1);
    expect(diffDays("2026-12-30", "2027-01-02")).toBe(3);
    expect(diffDays("2026-11-25", "2026-11-20")).toBe(-5);
    expect(diffDays("2026-03-01", "2026-03-01")).toBe(0);
  });
});
