import { addMonths, makeDate, parseDate } from "./dates";

export type RuleSchedule = {
  frequency: "monthly" | "yearly";
  dayOfMonth: number;
  monthOfYear?: number | null;
  startDate: string;
  endDate?: string | null;
};

/**
 * Due dates of a rule within [from, to] (inclusive), also bounded by the rule start/end.
 * Days past the end of a month clamp to its last day (31st -> Feb 28/29).
 */
export function generateOccurrences(rule: RuleSchedule, from: string, to: string): string[] {
  const lower = rule.startDate > from ? rule.startDate : from;
  const upper = rule.endDate && rule.endDate < to ? rule.endDate : to;
  if (lower > upper) return [];

  const start = parseDate(rule.startDate);
  const out: string[] = [];

  if (rule.frequency === "monthly") {
    for (let i = 0; i < 12 * 60; i++) {
      const { y, m } = addMonths(start.y, start.m, i);
      const date = makeDate(y, m, rule.dayOfMonth);
      if (date > upper) break;
      if (date >= lower) out.push(date);
    }
  } else {
    const month = rule.monthOfYear ?? start.m;
    for (let y = start.y; y <= start.y + 60; y++) {
      const date = makeDate(y, month, rule.dayOfMonth);
      if (date > upper) break;
      if (date >= lower) out.push(date);
    }
  }
  return out;
}

/**
 * Drops generated dates whose period (month, or year for yearly rules) already has a kept row,
 * so editing a rule never creates a second row next to a paid or hand-edited one.
 */
export function skipOccupiedPeriods(
  dates: string[],
  existingDates: string[],
  frequency: "monthly" | "yearly",
): string[] {
  const key = (d: string) => (frequency === "yearly" ? d.slice(0, 4) : d.slice(0, 7));
  const taken = new Set(existingDates.map(key));
  return dates.filter((d) => !taken.has(key(d)));
}
