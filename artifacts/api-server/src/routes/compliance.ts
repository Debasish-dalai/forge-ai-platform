import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, complianceEventsTable } from "@workspace/db";
import {
  UpdateComplianceEventParams,
  UpdateComplianceEventBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/compliance", async (_req, res): Promise<void> => {
  const events = await db
    .select()
    .from(complianceEventsTable)
    .orderBy(complianceEventsTable.dueDate);
  res.json(events);
});

router.patch("/compliance/:id", async (req, res): Promise<void> => {
  const params = UpdateComplianceEventParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const body = UpdateComplianceEventBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const updateData: Record<string, unknown> = { updatedAt: new Date() };
  if (body.data.status !== undefined) updateData.status = body.data.status;
  if (body.data.estimatedAmount !== undefined) updateData.estimatedAmount = body.data.estimatedAmount;
  if (body.data.notes !== undefined) updateData.notes = body.data.notes;

  const [updated] = await db
    .update(complianceEventsTable)
    .set(updateData)
    .where(eq(complianceEventsTable.id, params.data.id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Compliance event not found" });
    return;
  }

  res.json(updated);
});

export default router;
