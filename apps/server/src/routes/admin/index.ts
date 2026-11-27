import { Router } from "express";

import { adminMenusRouter } from "./menus.js";

// @TODO: 인증 연결
// app.ts가 ADMIN_API_ENABLED일 때 임시 연결
export const adminRouter = Router();

adminRouter.use("/restaurants", adminMenusRouter);
