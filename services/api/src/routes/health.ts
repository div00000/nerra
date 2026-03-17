import { Router } from "express";
import { pool } from "../db/pool";
import { asyncHandler } from "../lib/asyncHandler";

export const healthRouter = Router();

healthRouter.get(
  "/health",
  asyncHandler(async (_request, response) => {
    await pool.query("SELECT 1");

    response.json({
      status: "ok",
      database: "up",
      timestamp: new Date().toISOString()
    });
  })
);

