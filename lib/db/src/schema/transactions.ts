import { pgTable, text, serial, timestamp, integer, real, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const transactionsTable = pgTable("transactions", {
  id: serial("id").primaryKey(),
  orgId: integer("org_id").notNull().default(1),
  statementId: integer("statement_id"),
  transactionDate: text("transaction_date").notNull(),
  rawNarration: text("raw_narration").notNull(),
  parsedName: text("parsed_name"),
  amount: real("amount").notNull(),
  type: text("type").notNull(),
  categoryId: integer("category_id"),
  aiConfidence: real("ai_confidence"),
  needsReview: boolean("needs_review").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertTransactionSchema = createInsertSchema(transactionsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertTransaction = z.infer<typeof insertTransactionSchema>;
export type Transaction = typeof transactionsTable.$inferSelect;
