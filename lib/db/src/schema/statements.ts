import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const statementsTable = pgTable("statements", {
  id: serial("id").primaryKey(),
  orgId: integer("org_id").notNull().default(1),
  bankCode: text("bank_code").notNull(),
  fileName: text("file_name").notNull(),
  parseStatus: text("parse_status").notNull().default("pending"),
  transactionCount: integer("transaction_count"),
  periodStart: text("period_start"),
  periodEnd: text("period_end"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertStatementSchema = createInsertSchema(statementsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertStatement = z.infer<typeof insertStatementSchema>;
export type Statement = typeof statementsTable.$inferSelect;
