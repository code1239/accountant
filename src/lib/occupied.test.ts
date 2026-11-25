import { describe, expect, it } from "vitest";
import { skipOccupiedPeriods } from "./recurrence";

describe("skipOccupiedPeriods", () => {
  it("skips months that already have a row", () => {
    expect(
      skipOccupiedPeriods(["2026-11-10", "2026-12-10", "2027-01-10"], ["2026-11-05"], "monthly"),
    ).toEqual(["2026-12-10", "2027-01-10"]);
  });
  it("skips whole years for yearly rules", () => {
    expect(skipOccupiedPeriods(["2026-07-15", "2027-07-15"], ["2026-03-01"], "yearly")).toEqual(["2027-07-15"]);
  });
  it("keeps everything when nothing exists", () => {
    expect(skipOccupiedPeriods(["2026-11-10"], [], "monthly")).toEqual(["2026-11-10"]);
  });
});
