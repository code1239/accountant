/** Failed attempts are counted over this sliding window. */
export const LOGIN_WINDOW_MINUTES = 15;
/** Failed attempts allowed for one username within the window. */
export const MAX_FAILURES_PER_USERNAME = 5;
/** Failed attempts allowed from one IP (any usernames) within the window. */
export const MAX_FAILURES_PER_IP = 20;

export function normalizeUsername(raw: string): string {
  return raw.trim().toLowerCase().slice(0, 64);
}

/** Client IP as reported by the platform (Vercel sets x-forwarded-for / x-real-ip). */
export function clientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return (forwarded || headers.get("x-real-ip") || "unknown").slice(0, 64);
}

export function isLoginBlocked(counts: { username: number; ip: number }): boolean {
  return counts.username >= MAX_FAILURES_PER_USERNAME || counts.ip >= MAX_FAILURES_PER_IP;
}
