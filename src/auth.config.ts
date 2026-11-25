import type { NextAuthConfig } from "next-auth";
import { IDLE_TIMEOUT_SECONDS } from "@/lib/idle";

/**
 * Auth settings shared by `auth.ts` (full setup with the Credentials provider) and `proxy.ts`.
 * No database or bcrypt imports here, so the proxy stays light.
 *
 * Idle timeout: the JWT and its cookie expire IDLE_TIMEOUT_SECONDS after they were last issued.
 * Auth.js re-issues them on every proxied page request and on GET /api/auth/session, so the
 * session slides while the user is active and dies after 30 minutes of inactivity.
 */
export const authConfig = {
  session: { strategy: "jwt", maxAge: IDLE_TIMEOUT_SECONDS },
  trustHost: true,
  providers: [],
  logger: {
    // An idle-expired session cookie is routine here, not an error worth logging.
    error(error) {
      if (error.name === "JWTSessionError") return;
      console.error(error);
    },
  },
  callbacks: {
    jwt({ token, user }) {
      if (user?.id) token.uid = user.id;
      return token;
    },
    session({ session, token }) {
      if (token.uid) session.user.id = token.uid as string;
      return session;
    },
  },
} satisfies NextAuthConfig;
