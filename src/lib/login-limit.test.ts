import { describe, expect, it } from "vitest";
import {
  MAX_FAILURES_PER_IP,
  MAX_FAILURES_PER_USERNAME,
  clientIp,
  isLoginBlocked,
  normalizeUsername,
} from "./login-limit";

describe("login rate limit", () => {
  it("allows attempts below both limits", () => {
    expect(isLoginBlocked({ username: MAX_FAILURES_PER_USERNAME - 1, ip: MAX_FAILURES_PER_IP - 1 })).toBe(false);
  });
  it("blocks a username after too many failures", () => {
    expect(isLoginBlocked({ username: MAX_FAILURES_PER_USERNAME, ip: 0 })).toBe(true);
  });
  it("blocks an IP after too many failures across usernames", () => {
    expect(isLoginBlocked({ username: 0, ip: MAX_FAILURES_PER_IP })).toBe(true);
  });
  it("counts usernames case- and space-insensitively", () => {
    expect(normalizeUsername("  Admin ")).toBe("admin");
  });
  it("takes the first forwarded IP", () => {
    expect(clientIp(new Headers({ "x-forwarded-for": "1.2.3.4, 10.0.0.1" }))).toBe("1.2.3.4");
    expect(clientIp(new Headers({ "x-real-ip": "5.6.7.8" }))).toBe("5.6.7.8");
    expect(clientIp(new Headers())).toBe("unknown");
  });
});
