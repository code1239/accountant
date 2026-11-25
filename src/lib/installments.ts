import { addMonths, makeDate, parseDate } from "./dates";
import { fromCents, toCents } from "./money";

/** Splits a total into `count` installments; leftover cents go on the last one. */
export function splitInstallments(total: string, count: number): string[] {
  if (!Number.isInteger(count) || count < 1) throw new Error("count must be a positive integer");
  const cents = toCents(total);
  const base = Math.floor(cents / count);
  const amounts: number[] = new Array(count).fill(base);
  amounts[count - 1] += cents - base * count;
  return amounts.map(fromCents);
}

/** Due dates: first on/after startDate on dayOfMonth, then monthly. */
export function installmentDates(startDate: string, dayOfMonth: number, count: number): string[] {
  const { y, m } = parseDate(startDate);
  const first = makeDate(y, m, dayOfMonth);
  const offset = first < startDate ? 1 : 0;
  return Array.from({ length: count }, (_, i) => {
    const t = addMonths(y, m, offset + i);
    return makeDate(t.y, t.m, dayOfMonth);
  });
}
