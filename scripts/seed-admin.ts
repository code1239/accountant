import { config } from "dotenv";
config({ path: ".env.local" });

async function main() {
  const username = process.env.ADMIN_USERNAME?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!username || !password) throw new Error("ADMIN_USERNAME and ADMIN_PASSWORD must be set");
  if (password.length < 10) throw new Error("ADMIN_PASSWORD must be at least 10 characters");

  const { eq } = await import("drizzle-orm");
  const { db } = await import("../src/db");
  const { users } = await import("../src/db/schema");
  const { createUserWithDefaults } = await import("../src/lib/users");

  const existing = await db.select({ id: users.id }).from(users).where(eq(users.username, username));
  if (existing.length) {
    console.log(`Admin "${username}" already exists, nothing to do.`);
  } else {
    await createUserWithDefaults(db, { username, password, role: "admin" });
    console.log(`Admin "${username}" created.`);
  }
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
