import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, statementsTable, transactionsTable, categoriesTable } from "@workspace/db";
import {
  UploadStatementBody,
  GetStatementParams,
  ParseStatementParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/statements", async (_req, res): Promise<void> => {
  const statements = await db
    .select()
    .from(statementsTable)
    .orderBy(statementsTable.createdAt);
  res.json(statements);
});

router.post("/statements", async (req, res): Promise<void> => {
  const parsed = UploadStatementBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [statement] = await db
    .insert(statementsTable)
    .values({
      bankCode: parsed.data.bankCode,
      fileName: parsed.data.fileName,
      parseStatus: "pending",
    })
    .returning();

  res.status(201).json(statement);
});

router.get("/statements/:id", async (req, res): Promise<void> => {
  const params = GetStatementParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [statement] = await db
    .select()
    .from(statementsTable)
    .where(eq(statementsTable.id, params.data.id));

  if (!statement) {
    res.status(404).json({ error: "Statement not found" });
    return;
  }

  res.json(statement);
});

// Simulate parsing — marks as completed and generates sample transactions
router.post("/statements/:id/parse", async (req, res): Promise<void> => {
  const params = ParseStatementParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [statement] = await db
    .select()
    .from(statementsTable)
    .where(eq(statementsTable.id, params.data.id));

  if (!statement) {
    res.status(404).json({ error: "Statement not found" });
    return;
  }

  // Get categories
  const cats = await db.select().from(categoriesTable);
  const findCat = (name: string) => cats.find((c) => c.name === name)?.id;

  // Generate realistic sample transactions
  const now = new Date();
  const sampleTransactions = [
    {
      transactionDate: new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split("T")[0],
      rawNarration: "INF/NEFT/00293847/RAZORPAY_REVENUE_MAY",
      parsedName: "Razorpay Revenue",
      amount: 847500,
      type: "inflow",
      categoryId: findCat("Revenue") ?? null,
      aiConfidence: 0.97,
      needsReview: false,
    },
    {
      transactionDate: new Date(now.getFullYear(), now.getMonth(), 3).toISOString().split("T")[0],
      rawNarration: "UPI/P2M/DIGITALOCEAN_INFRA_JUN",
      parsedName: "DigitalOcean Infrastructure",
      amount: 28400,
      type: "outflow",
      categoryId: findCat("Tech Infrastructure") ?? null,
      aiConfidence: 0.91,
      needsReview: false,
    },
    {
      transactionDate: new Date(now.getFullYear(), now.getMonth(), 5).toISOString().split("T")[0],
      rawNarration: "NEFT/TDS/PAYMENT/Q1/2025",
      parsedName: "TDS Payment Q1",
      amount: 74200,
      type: "outflow",
      categoryId: findCat("Regulatory Tax") ?? null,
      aiConfidence: 0.99,
      needsReview: false,
    },
    {
      transactionDate: new Date(now.getFullYear(), now.getMonth(), 7).toISOString().split("T")[0],
      rawNarration: "IMPS/PAYROLL/MAY/BATCH001",
      parsedName: "Payroll May",
      amount: 320000,
      type: "outflow",
      categoryId: findCat("Payroll") ?? null,
      aiConfidence: 0.95,
      needsReview: false,
    },
    {
      transactionDate: new Date(now.getFullYear(), now.getMonth(), 10).toISOString().split("T")[0],
      rawNarration: "UPI/META/ADS/FACEBOOK_INV_298374",
      parsedName: "Meta Ads",
      amount: 45000,
      type: "outflow",
      categoryId: findCat("Marketing") ?? null,
      aiConfidence: 0.88,
      needsReview: false,
    },
    {
      transactionDate: new Date(now.getFullYear(), now.getMonth(), 12).toISOString().split("T")[0],
      rawNarration: "INF/NEFT/CLIENT_RETAINER_ACME",
      parsedName: "Client Retainer - Acme Corp",
      amount: 150000,
      type: "inflow",
      categoryId: findCat("Revenue") ?? null,
      aiConfidence: 0.82,
      needsReview: true,
    },
    {
      transactionDate: new Date(now.getFullYear(), now.getMonth(), 15).toISOString().split("T")[0],
      rawNarration: "NEFT/GST/CHALLAN/GSTR3B/MAY",
      parsedName: "GST Payment GSTR-3B",
      amount: 112500,
      type: "outflow",
      categoryId: findCat("Regulatory Tax") ?? null,
      aiConfidence: 0.99,
      needsReview: false,
    },
    {
      transactionDate: new Date(now.getFullYear(), now.getMonth(), 18).toISOString().split("T")[0],
      rawNarration: "UPI/AWS/AMAZON_WEB_SERVICES_BILL",
      parsedName: "AWS Cloud Services",
      amount: 38700,
      type: "outflow",
      categoryId: findCat("Tech Infrastructure") ?? null,
      aiConfidence: 0.94,
      needsReview: false,
    },
    {
      transactionDate: new Date(now.getFullYear(), now.getMonth(), 20).toISOString().split("T")[0],
      rawNarration: "RTGS/TRANSFER/UNKNOWN_REF_20984",
      parsedName: null,
      amount: 25000,
      type: "outflow",
      categoryId: null,
      aiConfidence: 0.61,
      needsReview: true,
    },
    {
      transactionDate: new Date(now.getFullYear(), now.getMonth(), 22).toISOString().split("T")[0],
      rawNarration: "UPI/NOTION_SUBSCRIPTION_ANN",
      parsedName: "Notion Annual Subscription",
      amount: 4800,
      type: "outflow",
      categoryId: findCat("Tech Infrastructure") ?? null,
      aiConfidence: 0.92,
      needsReview: false,
    },
  ];

  await db.insert(transactionsTable).values(
    sampleTransactions.map((t) => ({
      ...t,
      statementId: params.data.id,
      orgId: 1,
    }))
  );

  const [updated] = await db
    .update(statementsTable)
    .set({
      parseStatus: "completed",
      transactionCount: sampleTransactions.length,
      periodStart: new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split("T")[0],
      periodEnd: new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().split("T")[0],
      updatedAt: new Date(),
    })
    .where(eq(statementsTable.id, params.data.id))
    .returning();

  res.json(updated);
});

export default router;
