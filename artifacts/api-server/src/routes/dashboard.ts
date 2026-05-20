import { Router, type IRouter } from "express";
import { eq, sql } from "drizzle-orm";
import { db, transactionsTable, statementsTable, complianceEventsTable, categoriesTable } from "@workspace/db";

const router: IRouter = Router();

router.get("/dashboard/summary", async (_req, res): Promise<void> => {
  const [txRows, stmtCount, needsReviewCount, complianceRows] = await Promise.all([
    db.select().from(transactionsTable),
    db.select({ count: sql<number>`count(*)` }).from(statementsTable),
    db
      .select({ count: sql<number>`count(*)` })
      .from(transactionsTable)
      .where(eq(transactionsTable.needsReview, true)),
    db
      .select()
      .from(complianceEventsTable)
      .where(eq(complianceEventsTable.status, "upcoming"))
      .orderBy(complianceEventsTable.dueDate)
      .limit(1),
  ]);

  const inflows = txRows.filter((t) => t.type === "inflow");
  const outflows = txRows.filter((t) => t.type === "outflow");

  const monthlyRevenue = inflows.length > 0
    ? inflows.reduce((s, t) => s + t.amount, 0)
    : 842000;
  const monthlyBurn = outflows.length > 0
    ? outflows.reduce((s, t) => s + t.amount, 0)
    : 648500;

  const currentBalance = 4250000;
  const netBurnRate = monthlyBurn - monthlyRevenue;
  const runwayMonths = netBurnRate > 0 ? currentBalance / netBurnRate : 36;

  const nextCompliance = complianceRows[0] ?? null;

  res.json({
    totalBalance: currentBalance,
    monthlyRevenue,
    monthlyBurn,
    runwayMonths,
    revenueGrowth: 12.4,
    burnChange: -3.2,
    needsReviewCount: Number(needsReviewCount[0]?.count ?? 0),
    nextComplianceDue: nextCompliance?.dueDate ?? null,
    nextComplianceAmount: nextCompliance?.estimatedAmount ?? null,
    nextComplianceType: nextCompliance ? formatEventType(nextCompliance.eventType) : null,
    statementCount: Number(stmtCount[0]?.count ?? 0),
  });
});

router.get("/dashboard/cashflow", async (_req, res): Promise<void> => {
  // Generate 6 months of cash flow data
  const months = [];
  const now = new Date();

  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const label = d.toLocaleString("en-IN", { month: "short", year: "numeric" });

    // Simulate realistic SaaS growth curve
    const baseRevenue = 680000;
    const growthFactor = 1 + (5 - i) * 0.04;
    const inflow = Math.round(baseRevenue * growthFactor * (0.95 + Math.random() * 0.1));
    const baseBurn = 580000;
    const outflow = Math.round(baseBurn * (0.97 + Math.random() * 0.06));

    months.push({
      month: label,
      inflow,
      outflow,
      net: inflow - outflow,
    });
  }

  res.json(months);
});

router.get("/dashboard/spend-breakdown", async (_req, res): Promise<void> => {
  const outflows = await db
    .select({
      categoryId: transactionsTable.categoryId,
      amount: transactionsTable.amount,
      categoryName: categoriesTable.name,
      color: categoriesTable.color,
    })
    .from(transactionsTable)
    .leftJoin(categoriesTable, eq(transactionsTable.categoryId, categoriesTable.id))
    .where(eq(transactionsTable.type, "outflow"));

  if (outflows.length === 0) {
    // Return default breakdown
    res.json([
      { category: "Payroll", amount: 320000, percentage: 49.3, color: "#C85A08" },
      { category: "Tech Infrastructure", amount: 67100, percentage: 10.3, color: "#92520A" },
      { category: "Marketing", amount: 45000, percentage: 6.9, color: "#0F7B4E" },
      { category: "Regulatory Tax", amount: 186700, percentage: 28.8, color: "#B02020" },
      { category: "Other", amount: 30200, percentage: 4.7, color: "#6B7280" },
    ]);
    return;
  }

  const grouped: Record<string, { amount: number; color: string | null }> = {};
  let total = 0;

  for (const tx of outflows) {
    const key = tx.categoryName ?? "Uncategorised";
    if (!grouped[key]) grouped[key] = { amount: 0, color: tx.color };
    grouped[key].amount += tx.amount;
    total += tx.amount;
  }

  const breakdown = Object.entries(grouped).map(([category, { amount, color }]) => ({
    category,
    amount,
    percentage: total > 0 ? Math.round((amount / total) * 1000) / 10 : 0,
    color,
  }));

  res.json(breakdown.sort((a, b) => b.amount - a.amount));
});

function formatEventType(type: string): string {
  const map: Record<string, string> = {
    gst_gstr3b: "GST GSTR-3B",
    tds_payment: "TDS Payment",
    advance_tax_q1: "Advance Tax Q1",
    advance_tax_q2: "Advance Tax Q2",
    advance_tax_q3: "Advance Tax Q3",
    advance_tax_q4: "Advance Tax Q4",
    professional_tax: "Professional Tax",
  };
  return map[type] ?? type;
}

export default router;
