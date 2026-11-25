import {
  boolean,
  date,
  index,
  integer,
  numeric,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

export const roleEnum = pgEnum("role", ["admin", "user"]);
export const txTypeEnum = pgEnum("tx_type", ["income", "expense"]);
export const txStatusEnum = pgEnum("tx_status", ["pending", "paid"]);
export const txSourceEnum = pgEnum("tx_source", ["manual", "recurring", "installment"]);
export const frequencyEnum = pgEnum("frequency", ["monthly", "yearly"]);
export const reminderScopeEnum = pgEnum("reminder_scope", ["rent", "all_recurring"]);

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  username: varchar("username", { length: 64 }).notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  email: varchar("email", { length: 255 }),
  role: roleEnum("role").notNull().default("user"),
  isActive: boolean("is_active").notNull().default(true),
  currency: varchar("currency", { length: 3 }).notNull().default("TRY"),
  locale: varchar("locale", { length: 5 }).notNull().default("tr"),
  reminderEnabled: boolean("reminder_enabled").notNull().default(false),
  reminderDaysBefore: integer("reminder_days_before").notNull().default(1),
  reminderScope: reminderScopeEnum("reminder_scope").notNull().default("rent"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const categories = pgTable(
  "categories",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 80 }).notNull(),
    type: txTypeEnum("type").notNull(),
    color: varchar("color", { length: 9 }).notNull().default("#64748b"),
  },
  (t) => [index("categories_user_idx").on(t.userId)],
);

export const properties = pgTable(
  "properties",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 120 }).notNull(),
    address: text("address"),
    tenantName: varchar("tenant_name", { length: 120 }),
    tenantPhone: varchar("tenant_phone", { length: 40 }),
    notes: text("notes"),
    archivedAt: timestamp("archived_at", { withTimezone: true }),
  },
  (t) => [index("properties_user_idx").on(t.userId)],
);

export const recurringRules = pgTable(
  "recurring_rules",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    type: txTypeEnum("type").notNull(),
    title: varchar("title", { length: 160 }).notNull(),
    categoryId: uuid("category_id").references(() => categories.id, { onDelete: "set null" }),
    propertyId: uuid("property_id").references(() => properties.id, { onDelete: "set null" }),
    amount: numeric("amount", { precision: 14, scale: 2 }).notNull(),
    frequency: frequencyEnum("frequency").notNull().default("monthly"),
    dayOfMonth: integer("day_of_month").notNull(),
    monthOfYear: integer("month_of_year"),
    startDate: date("start_date").notNull(),
    endDate: date("end_date"),
    isActive: boolean("is_active").notNull().default(true),
  },
  (t) => [index("recurring_rules_user_idx").on(t.userId)],
);

export const installmentPlans = pgTable(
  "installment_plans",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    title: varchar("title", { length: 160 }).notNull(),
    categoryId: uuid("category_id").references(() => categories.id, { onDelete: "set null" }),
    totalAmount: numeric("total_amount", { precision: 14, scale: 2 }).notNull(),
    installmentCount: integer("installment_count").notNull(),
    startDate: date("start_date").notNull(),
    dayOfMonth: integer("day_of_month").notNull(),
  },
  (t) => [index("installment_plans_user_idx").on(t.userId)],
);

export const transactions = pgTable(
  "transactions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    type: txTypeEnum("type").notNull(),
    title: varchar("title", { length: 160 }).notNull(),
    categoryId: uuid("category_id").references(() => categories.id, { onDelete: "set null" }),
    propertyId: uuid("property_id").references(() => properties.id, { onDelete: "set null" }),
    amount: numeric("amount", { precision: 14, scale: 2 }).notNull(),
    dueDate: date("due_date").notNull(),
    status: txStatusEnum("status").notNull().default("pending"),
    paidAt: timestamp("paid_at", { withTimezone: true }),
    source: txSourceEnum("source").notNull().default("manual"),
    ruleId: uuid("rule_id").references(() => recurringRules.id, { onDelete: "set null" }),
    installmentPlanId: uuid("installment_plan_id").references(() => installmentPlans.id, {
      onDelete: "set null",
    }),
    installmentNo: integer("installment_no"),
    isOverridden: boolean("is_overridden").notNull().default(false),
    note: text("note"),
    reminderSentAt: timestamp("reminder_sent_at", { withTimezone: true }),
  },
  (t) => [
    index("transactions_user_due_idx").on(t.userId, t.dueDate),
    uniqueIndex("transactions_rule_due_uq").on(t.ruleId, t.dueDate),
    uniqueIndex("transactions_plan_no_uq").on(t.installmentPlanId, t.installmentNo),
  ],
);

export type User = typeof users.$inferSelect;
export type Category = typeof categories.$inferSelect;
export type Property = typeof properties.$inferSelect;
export type RecurringRule = typeof recurringRules.$inferSelect;
export type InstallmentPlan = typeof installmentPlans.$inferSelect;
export type Transaction = typeof transactions.$inferSelect;

/**
 * Failed sign-in attempts, used for login rate limiting (src/lib/login-limit.ts).
 * Written before anyone is authenticated, so unlike the other tables it has no user_id.
 * Rows older than a day are pruned on the next failure.
 */
export const loginAttempts = pgTable(
  "login_attempts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    username: varchar("username", { length: 64 }).notNull(),
    ip: varchar("ip", { length: 64 }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("login_attempts_username_idx").on(t.username, t.createdAt),
    index("login_attempts_ip_idx").on(t.ip, t.createdAt),
    index("login_attempts_created_idx").on(t.createdAt),
  ],
);
