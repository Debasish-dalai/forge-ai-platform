import { Router, type IRouter } from "express";
import healthRouter from "./health";
import organisationsRouter from "./organisations";
import statementsRouter from "./statements";
import transactionsRouter from "./transactions";
import complianceRouter from "./compliance";
import runwayRouter from "./runway";
import dashboardRouter from "./dashboard";
import chatRouter from "./chat";

const router: IRouter = Router();

router.use(healthRouter);
router.use(organisationsRouter);
router.use(statementsRouter);
router.use(transactionsRouter);
router.use(complianceRouter);
router.use(runwayRouter);
router.use(dashboardRouter);
router.use(chatRouter);

export default router;
