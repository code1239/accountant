import { describe, expect, it } from "vitest";
import { generateOccurrences } from "./recurrence";
import { installmentDates, splitInstallments } from "./installments";
import { fromCents, toCents } from "./money";
import { addDays, daysInMonth } from "./dates";

describe("money", () => {
  it("round-trips cents without float error", () => {
    expect(toCents("0.10") + toCents("0.20")).toBe(30);
    expect(fromCents(toCents("1234.5"))).toBe("1234.50");
    expect(toCents("12,5")).toBe(1250);
    expect(fromCents(-5)).toBe("-0.05");
  });
  it("rejects garbage", () => {
    expect(() => toCents("abc")).toThrow();
  });
});

describe("dates", () => {
  it("knows leap years", () => {
    expect(daysInMonth(2028, 2)).toBe(29);
    expect(daysInMonth(2027, 2)).toBe(28);
  });
  it("adds days across month and year", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
  });
});

describe("generateOccurrences", () => {
  it("clamps day 31 to month end", () => {
    const r = generateOccurrences(
      { frequency: "monthly", dayOfMonth: 31, startDate: "2027-01-01" },
      "2027-01-01",
      "2027-04-30",
    );
    expect(r).toEqual(["2027-01-31", "2027-02-28", "2027-03-31", "2027-04-30"]);
  });
  it("uses 29 Feb in leap years", () => {
    const r = generateOccurrences(
      { frequency: "monthly", dayOfMonth: 30, startDate: "2028-02-01" },
      "2028-02-01",
      "2028-02-29",
    );
    expect(r).toEqual(["2028-02-29"]);
  });
  it("respects start and end dates", () => {
    const r = generateOccurrences(
      { frequency: "monthly", dayOfMonth: 5, startDate: "2026-03-10", endDate: "2026-06-30" },
      "2026-01-01",
      "2026-12-31",
    );
    expect(r).toEqual(["2026-04-05", "2026-05-05", "2026-06-05"]);
  });
  it("handles yearly rules", () => {
    const r = generateOccurrences(
      { frequency: "yearly", dayOfMonth: 15, monthOfYear: 7, startDate: "2025-01-01" },
      "2026-01-01",
      "2028-12-31",
    );
    expect(r).toEqual(["2026-07-15", "2027-07-15", "2028-07-15"]);
  });
  it("returns nothing for an empty window", () => {
    expect(
      generateOccurrences({ frequency: "monthly", dayOfMonth: 1, startDate: "2026-01-01" }, "2026-05-01", "2026-04-01"),
    ).toEqual([]);
  });
});

describe("installments", () => {
  it("puts leftover cents on the last installment and keeps the total", () => {
    const parts = splitInstallments("100.00", 3);
    expect(parts).toEqual(["33.33", "33.33", "33.34"]);
    expect(parts.reduce((s, p) => s + toCents(p), 0)).toBe(10000);
  });
  it("generates monthly dates, rolling to next month if the day already passed", () => {
    expect(installmentDates("2026-11-25", 5, 3)).toEqual(["2026-12-05", "2027-01-05", "2027-02-05"]);
    expect(installmentDates("2026-11-01", 31, 3)).toEqual(["2026-11-30", "2026-12-31", "2027-01-31"]);
  });
});
