import { z } from "zod";
import { fromCents, toCents } from "./money";
import { makeDate, parseDate } from "./dates";

/** Positive money amount, normalized to a "1234.50" string. */
export const amountSchema = z
  .string()
  .trim()
  .regex(/^\d{1,12}([.,]\d{1,2})?$/)
  .transform((v) => fromCents(toCents(v)))
  .refine((v) => v !== "0.00");

/** Real calendar date as YYYY-MM-DD. */
export const dateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine((s) => {
    const { y, m, d } = parseDate(s);
    return m >= 1 && m <= 12 && makeDate(y, m, d) === s;
  });

export const uuidOrEmpty = z.union([z.literal(""), z.string().uuid()]);

export const monthSchema = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/);
