import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { z } from "zod";
import { authConfig } from "@/auth.config";
import { db } from "@/db";
import { users } from "@/db/schema";

// Compared against when the user does not exist, so timing does not reveal valid usernames.
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", 12);

const credentialsSchema = z.object({
  username: z.string().min(1).max(64),
  password: z.string().min(1).max(200),
});

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: { username: {}, password: {} },
      async authorize(raw) {
        const parsed = credentialsSchema.safeParse(raw);
        if (!parsed.success) return null;
        const username = parsed.data.username.trim().toLowerCase();
        const [user] = await db.select().from(users).where(eq(users.username, username)).limit(1);
        const ok = await bcrypt.compare(parsed.data.password, user?.passwordHash ?? DUMMY_HASH);
        if (!user || !ok || !user.isActive) return null;
        return { id: user.id, name: user.username };
      },
    }),
  ],
});
