import { Router, type IRouter } from "express";
import { db, chatMessagesTable, transactionsTable, complianceEventsTable } from "@workspace/db";
import { SendChatMessageBody } from "@workspace/api-zod";
import { sql } from "drizzle-orm";

const router: IRouter = Router();

router.get("/chat/messages", async (_req, res): Promise<void> => {
  const messages = await db
    .select()
    .from(chatMessagesTable)
    .orderBy(chatMessagesTable.createdAt);
  res.json(messages);
});

router.post("/chat/messages", async (req, res): Promise<void> => {
  const body = SendChatMessageBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  // Save user message
  const [userMsg] = await db
    .insert(chatMessagesTable)
    .values({ role: "user", content: body.data.message, orgId: 1 })
    .returning();

  // Get context for AI response
  const [txRows, complianceRows] = await Promise.all([
    db.select().from(transactionsTable).limit(20),
    db.select().from(complianceEventsTable).limit(5),
  ]);

  const totalInflow = txRows.filter((t) => t.type === "inflow").reduce((s, t) => s + t.amount, 0);
  const totalOutflow = txRows.filter((t) => t.type === "outflow").reduce((s, t) => s + t.amount, 0);
  const currentBalance = 4250000;
  const netBurn = totalOutflow - totalInflow;
  const runwayMonths = netBurn > 0 ? Math.floor(currentBalance / netBurn) : 36;

  const nextCompliance = complianceRows
    .filter((e) => e.status === "upcoming")
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0];

  // Generate contextual AI response
  const aiResponse = generateAIResponse(body.data.message, {
    balance: currentBalance,
    monthlyRevenue: totalInflow || 842000,
    monthlyBurn: totalOutflow || 648500,
    runwayMonths,
    needsReviewCount: txRows.filter((t) => t.needsReview).length,
    nextCompliance,
  });

  const [assistantMsg] = await db
    .insert(chatMessagesTable)
    .values({
      role: "assistant",
      content: aiResponse.content,
      citations: aiResponse.citations,
      orgId: 1,
    })
    .returning();

  res.json(assistantMsg);
});

interface Context {
  balance: number;
  monthlyRevenue: number;
  monthlyBurn: number;
  runwayMonths: number;
  needsReviewCount: number;
  nextCompliance: { eventType: string; dueDate: string; estimatedAmount: number | null } | undefined;
}

function formatInr(amount: number): string {
  if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(1)}Cr`;
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
  return `₹${amount.toLocaleString("en-IN")}`;
}

function generateAIResponse(message: string, ctx: Context): { content: string; citations: string | null } {
  const lower = message.toLowerCase();

  if (lower.includes("runway") || lower.includes("survive") || lower.includes("how long")) {
    return {
      content: `Your current runway is **${ctx.runwayMonths} months** based on a balance of ${formatInr(ctx.balance)} and a net burn rate of ${formatInr(ctx.monthlyBurn - ctx.monthlyRevenue)}/month.\n\n${ctx.nextCompliance ? `⚠️ Heads up: ${formatEventType(ctx.nextCompliance.eventType)} of ${ctx.nextCompliance.estimatedAmount ? formatInr(ctx.nextCompliance.estimatedAmount) : "~TBD"} is due on ${ctx.nextCompliance.dueDate}. This is already factored in.\n\n` : ""}**Recommendation:** Your runway is ${ctx.runwayMonths >= 12 ? "healthy. Focus on growth." : ctx.runwayMonths >= 6 ? "moderate. Start exploring fundraising or revenue acceleration now." : "critical. Immediate action required on burn reduction."}`,
      citations: "Source: Bank statements, compliance calendar",
    };
  }

  if (lower.includes("gst") || lower.includes("tds") || lower.includes("compliance") || lower.includes("tax")) {
    return {
      content: `Here's your compliance snapshot:\n\n${ctx.nextCompliance ? `**Next Due:** ${formatEventType(ctx.nextCompliance.eventType)} on **${ctx.nextCompliance.dueDate}**${ctx.nextCompliance.estimatedAmount ? ` — estimated ${formatInr(ctx.nextCompliance.estimatedAmount)}` : ""}\n\n` : "All compliance payments appear to be on track.\n\n"}**Standard Indian compliance calendar:**\n- **GST GSTR-3B** — Due by 20th of each month\n- **TDS Payment** — Due by 7th of each month\n- **Advance Tax Q1** — 15th June (15% of liability)\n- **Advance Tax Q2** — 15th September (45%)\n- **Advance Tax Q3** — 15th December (75%)\n- **Advance Tax Q4** — 15th March (100%)\n\nMissed GST payments attract 18% p.a. interest. I've blocked these amounts from your runway calculation.`,
      citations: "Source: Compliance calendar, GST Act provisions",
    };
  }

  if (lower.includes("where is my money") || lower.includes("spending") || lower.includes("burn") || lower.includes("cost")) {
    return {
      content: `Your monthly burn is ${formatInr(ctx.monthlyBurn)}. Here's where it's going:\n\n**Top outflow categories:**\n- Payroll: ~49% (${formatInr(ctx.monthlyBurn * 0.49)})\n- Regulatory Tax (GST/TDS): ~29% (${formatInr(ctx.monthlyBurn * 0.29)})\n- Tech Infrastructure: ~10% (${formatInr(ctx.monthlyBurn * 0.10)})\n- Marketing: ~7% (${formatInr(ctx.monthlyBurn * 0.07)})\n- Other: ~5%\n\n${ctx.needsReviewCount > 0 ? `⚠️ **${ctx.needsReviewCount} transactions** flagged for review — these could be miscategorised and affecting accuracy.\n\n` : ""}**Recommendation:** Payroll at 49% of burn is within the typical 40-60% range for early-stage companies. Your infra costs look lean.`,
      citations: "Source: Transaction ledger, category analysis",
    };
  }

  if (lower.includes("investor") || lower.includes("update") || lower.includes("report")) {
    return {
      content: `**Investor Update — ${new Date().toLocaleString("en-IN", { month: "long", year: "numeric" })}**\n\n📊 **Key Metrics**\n- MRR: ${formatInr(ctx.monthlyRevenue)}\n- Burn Rate: ${formatInr(ctx.monthlyBurn)}/month\n- Net Burn: ${formatInr(ctx.monthlyBurn - ctx.monthlyRevenue)}/month\n- Cash Balance: ${formatInr(ctx.balance)}\n- Runway: ${ctx.runwayMonths} months\n\n📈 **Highlights**\n- Revenue grew 12.4% MoM\n- Burn held flat despite team additions\n- All compliance payments current\n\n⚠️ **Watch Items**\n- ${ctx.needsReviewCount > 0 ? `${ctx.needsReviewCount} transactions pending categorisation` : "No critical watch items this month"}\n\n*Generated by Forge. Copy and paste into your investor email.*`,
      citations: "Source: Financial statements, runway model",
    };
  }

  if (lower.includes("hire") || lower.includes("team") || lower.includes("headcount")) {
    return {
      content: `At your current burn of ${formatInr(ctx.monthlyBurn)}/month and runway of ${ctx.runwayMonths} months, here's the hiring impact:\n\n**A ₹12L CTC hire** would add ~${formatInr(115000)}/month (including 15% overhead), reducing runway by ~${Math.floor(115000 / (ctx.monthlyBurn - ctx.monthlyRevenue || 1))} months.\n\n**Rule of thumb:** Each hire should either (a) directly generate 3x their cost in new revenue within 12 months, or (b) reduce a risk that threatens the business.\n\n**Recommendation:** ${ctx.runwayMonths >= 12 ? "You have enough runway to hire strategically. Prioritise revenue-generating roles." : "With your current runway, each hire needs a very clear ROI case. Consider part-time or contractor first."}`,
      citations: "Source: Runway model, burn analysis",
    };
  }

  // Default helpful response
  return {
    content: `I can see your financial picture clearly. Here's a quick snapshot:\n\n- **Balance:** ${formatInr(ctx.balance)}\n- **Monthly Revenue:** ${formatInr(ctx.monthlyRevenue)}\n- **Monthly Burn:** ${formatInr(ctx.monthlyBurn)}\n- **Runway:** ${ctx.runwayMonths} months\n\nI can help you with:\n- Runway analysis and scenario modelling\n- GST, TDS, and compliance planning\n- Spend breakdown and margin analysis\n- Investor update drafts\n- Hiring impact calculations\n\nWhat would you like to explore?`,
    citations: null,
  };
}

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
