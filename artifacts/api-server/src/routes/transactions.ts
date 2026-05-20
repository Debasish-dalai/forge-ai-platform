import { Router, type IRouter } from "express";
import { eq, and, ilike, sql } from "drizzle-orm";
import { db, transactionsTable, categoriesTable } from "@workspace/db";
import {
  ListTransactionsQueryParams,
  UpdateTransactionParams,
  UpdateTransactionBody,
  BulkCategoriseTransactionsBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/transactions", async (req, res): Promise<void> => {
  const params = ListTransactionsQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const { statementId, type, needsReview, search, limit = 50, offset = 0 } = params.data;

  const conditions = [];
  if (statementId) conditions.push(eq(transactionsTable.statementId, statementId));
  if (type) conditions.push(eq(transactionsTable.type, type));
  if (needsReview !== undefined && needsReview !== null) {
    conditions.push(eq(transactionsTable.needsReview, needsReview));
  }
  if (search) {
    conditions.push(ilike(transactionsTable.rawNarration, `%${search}%`));
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const [transactions, countResult] = await Promise.all([
    db
      .select({
        id: transactionsTable.id,
        statementId: transactionsTable.statementId,
        transactionDate: transactionsTable.transactionDate,
        rawNarration: transactionsTable.rawNarration,
        parsedName: transactionsTable.parsedName,
        amount: transactionsTable.amount,
        type: transactionsTable.type,
        categoryId: transactionsTable.categoryId,
        categoryName: categoriesTable.name,
        aiConfidence: transactionsTable.aiConfidence,
        needsReview: transactionsTable.needsReview,
        createdAt: transactionsTable.createdAt,
      })
      .from(transactionsTable)
      .leftJoin(categoriesTable, eq(transactionsTable.categoryId, categoriesTable.id))
      .where(whereClause)
      .orderBy(sql`${transactionsTable.transactionDate} DESC`)
      .limit(limit ?? 50)
      .offset(offset ?? 0),
    db
      .select({ count: sql<number>`count(*)` })
      .from(transactionsTable)
      .where(whereClause),
  ]);

  res.json({
    transactions,
    total: Number(countResult[0]?.count ?? 0),
  });
});

router.patch("/transactions/:id", async (req, res): Promise<void> => {
  const params = UpdateTransactionParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const body = UpdateTransactionBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const updateData: Record<string, unknown> = { updatedAt: new Date() };
  if (body.data.categoryId !== undefined) updateData.categoryId = body.data.categoryId;
  if (body.data.parsedName !== undefined) updateData.parsedName = body.data.parsedName;
  if (body.data.needsReview !== undefined) updateData.needsReview = body.data.needsReview;

  const [updated] = await db
    .update(transactionsTable)
    .set(updateData)
    .where(eq(transactionsTable.id, params.data.id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Transaction not found" });
    return;
  }

  // Get category name
  let categoryName: string | null = null;
  if (updated.categoryId) {
    const [cat] = await db
      .select()
      .from(categoriesTable)
      .where(eq(categoriesTable.id, updated.categoryId));
    categoryName = cat?.name ?? null;
  }

  res.json({ ...updated, categoryName });
});

router.post("/transactions/bulk-categorise", async (req, res): Promise<void> => {
  const body = BulkCategoriseTransactionsBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  let updatedCount = 0;
  for (const id of body.data.transactionIds) {
    const result = await db
      .update(transactionsTable)
      .set({ categoryId: body.data.categoryId, needsReview: false, updatedAt: new Date() })
      .where(eq(transactionsTable.id, id))
      .returning();
    if (result.length > 0) updatedCount++;
  }

  res.json({ updatedCount });
});

router.get("/categories", async (_req, res): Promise<void> => {
  const categories = await db
    .select()
    .from(categoriesTable)
    .orderBy(categoriesTable.name);
  res.json(categories);
});

export default router;
