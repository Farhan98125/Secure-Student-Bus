import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import busesRouter from "./buses";
import studentsRouter from "./students";
import notificationsRouter from "./notifications";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(busesRouter);
router.use(studentsRouter);
router.use(notificationsRouter);
router.use(dashboardRouter);

export default router;
