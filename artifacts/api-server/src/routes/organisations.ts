import { Router, type IRouter } from "express";
import { db, organisationsTable } from "@workspace/db";
import { CreateOrganisationBody } from "@workspace/api-zod";
import { logger } from "../lib/logger";

const router: IRouter = Router();

router.get("/organisations", async (req, res): Promise<void> => {
  const orgs = await db.select().from(organisationsTable).limit(1);
  if (!orgs[0]) {
    res.status(404).json({ error: "No organisation found" });
    return;
  }
  res.json(orgs[0]);
});

router.post("/organisations", async (req, res): Promise<void> => {
  const parsed = CreateOrganisationBody.safeParse(req.body);
  if (!parsed.success) {
    req.log.warn({ errors: parsed.error.message }, "Invalid organisation input");
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const existing = await db.select().from(organisationsTable).limit(1);
  if (existing[0]) {
    const [updated] = await db
      .update(organisationsTable)
      .set({ ...parsed.data, updatedAt: new Date() })
      .returning();
    res.status(201).json(updated);
    return;
  }

  const [org] = await db.insert(organisationsTable).values(parsed.data).returning();
  logger.info({ orgId: org.id }, "Organisation created");
  res.status(201).json(org);
});

export default router;
