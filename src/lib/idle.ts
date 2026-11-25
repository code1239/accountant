/** A session ends after this many seconds without any request or user activity. */
export const IDLE_TIMEOUT_SECONDS = 30 * 60;

/** While the user is active in the browser, the session cookie is refreshed at most this often. */
export const KEEPALIVE_INTERVAL_MS = 5 * 60 * 1000;

/** Query values the login page understands in `?reason=`. */
export type LogoutReason = "idle" | "expired";
