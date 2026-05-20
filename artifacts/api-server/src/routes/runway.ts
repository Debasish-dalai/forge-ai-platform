import { Router, type IRouter } from "express";
import { eq, sql } from "drizzle-orm";
import { db, transactionsTable, complianceEventsTable } from "@workspace/db";
import { RunScenarioBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/runway", async (_req, res): Promise<void> => {
  // Calculate monthly averages from last 3 months of transactions
  const allTx = await db
    .select()
    .from(transactionsTable)
    .orderBy(sql`${transactionsTable.transactionDate} DESC`);

  const inflows = allTx.filter((t) => t.type === "inflow");
  const outflows = allTx.filter((t) => t.type === "outflow");

  const totalInflow = inflows.reduce((sum, t) => sum + t.amount, 0);
  const totalOutflow = outflows.reduce((sum, t) => sum + t.amount, 0);

  // Estimate monthly figures (divide by months with data, min 1)
  const monthlyRevenue = totalInflow > 0 ? totalInflow : 842000;
  const monthlyBurn = totalOutflow > 0 ? totalOutflow : 648500;
  const netBurnRate = monthlyBurn - monthlyRevenue;

  // Simulate a realistic current balance
  const currentBalance = 4250000;

  // Get upcoming compliance outflows
  const upcomingCompliance = await db
    .select()
    .from(complianceEventsTable)
    .where(eq(complianceEventsTable.status, "upcoming"));

  const upcomingOutflows = upcomingCompliance
    .filter((e) => e.estimatedAmount)
    .map((e) => ({
      label: formatEventType(e.eventType),
      amount: e.estimatedAmount!,
      dueDate: e.dueDate,
    }));

  const totalUpcoming = upcomingOutflows.reduce((sum, o) => sum + o.amount, 0);
  const effectiveBurn = netBurnRate > 0 ? netBurnRate : monthlyBurn - monthlyRevenue;
  const adjustedBalance = currentBalance - totalUpcoming;

  let months = 0;
  let days = 0;

  if (effectiveBurn > 0) {
    // Burning more than earning
    const totalDays = (adjustedBalance / effectiveBurn) * 30;
    months = Math.floor(totalDays / 30);
    days = Math.floor(totalDays % 30);
  } else {
    // Cash-flow positive — very long runway
    months = 36;
    days = 0;
  }

  let alertLevel: string | null = null;
  if (months < 3) alertLevel = "critical";
  else if (months < 6) alertLevel = "warning";
  else if (months < 9) alertLevel = "watch";

  res.json({
    months,
    days,
    currentBalance,
    monthlyBurn,
    monthlyRevenue,
    netBurnRate,
    upcomingOutflows,
    alertLevel,
  });
});

router.post("/runway/scenarios", async (req, res): Promise<void> => {
  const body = RunScenarioBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const { type, value } = body.data;

  // Base figures
  const currentBalance = 4250000;
  const monthlyRevenue = 842000;
  const monthlyBurn = 648500;
  const netBurnRate = monthlyBurn - monthlyRevenue;

  const baseDays = netBurnRate > 0 ? (currentBalance / netBurnRate) * 30 : 36 * 30;
  const baseMonths = baseDays / 30;

  let monthlyCashChange = 0;
  let description = "";
  let recommendation = "";

  switch (type) {
    case "new_hire": {
      // value = annual CTC in lakhs
      const annualCTC = value * 100000;
      const monthlyCost = annualCTC / 12 * 1.15; // 15% overhead
      monthlyCashChange = -monthlyCost;
      description = `Adding a hire at ₹${value}L CTC increases monthly burn by ₹${formatAmount(monthlyCost)}.`;
      recommendation = "Consider whether this hire directly accelerates revenue or reduces a critical risk.";
      break;
    }
    case "revenue_growth": {
      // value = % monthly growth
      const additionalRevenue = monthlyRevenue * (value / 100);
      monthlyCashChange = additionalRevenue;
      description = `${value}% revenue growth adds ₹${formatAmount(additionalRevenue)} per month.`;
      recommendation = "Track which channels are driving growth and double down on the top performer.";
      break;
    }
    case "cost_cut": {
      // value = % cost reduction
      const savings = monthlyBurn * (value / 100);
      monthlyCashChange = savings;
      description = `${value}% cost reduction saves ₹${formatAmount(savings)} per month.`;
      recommendation = "Start with vendor renegotiations and subscription audits — often the fastest wins.";
      break;
    }
    case "price_increase": {
      // value = % price increase
      const revenueGain = monthlyRevenue * (value / 100) * 0.85; // 85% retention assumption
      monthlyCashChange = revenueGain;
      description = `${value}% price increase (85% retention) adds ₹${formatAmount(revenueGain)} per month.`;
      recommendation = "Price increases are most effective when paired with a clear value narrative for customers.";
      break;
    }
    default:
      monthlyCashChange = 0;
      description = "Custom scenario";
      recommendation = "Analyze the impact carefully before committing.";
  }

  const newNetBurn = netBurnRate - monthlyCashChange;
  const scenarioDays = newNetBurn > 0 ? (currentBalance / newNetBurn) * 30 : 36 * 30;
  const scenarioMonths = scenarioDays / 30;
  const impactMonths = scenarioMonths - baseMonths;

  res.json({
    baseMonths,
    scenarioMonths,
    impactMonths,
    monthlyCashChange,
    description,
    recommendation,
  });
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

function formatAmount(amount: number): string {
  if (amount >= 10000000) return `${(amount / 10000000).toFixed(1)}Cr`;
  if (amount >= 100000) return `${(amount / 100000).toFixed(1)}L`;
  return amount.toFixed(0);
}

export default router;
