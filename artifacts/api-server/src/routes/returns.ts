import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, returnsTable, ordersTable } from "@workspace/db";
import { authenticate, requireRole } from "../middlewares/authenticate";
import { CreateReturnBody, UpdateReturnStatusBody, UpdateReturnStatusParams } from "@workspace/api-zod";

const router: IRouter = Router();

async function formatReturn(r: typeof returnsTable.$inferSelect) {
  const [order] = await db.select({ orderNumber: ordersTable.orderNumber }).from(ordersTable).where(eq(ordersTable.id, r.orderId));
  return {
    id: r.id,
    orderId: r.orderId,
    orderNumber: order?.orderNumber ?? null,
    userId: r.userId,
    reason: r.reason,
    description: r.description ?? null,
    status: r.status,
    createdAt: r.createdAt.toISOString(),
  };
}

router.get("/returns", authenticate, async (req, res): Promise<void> => {
  let returns;
  if (req.user!.role === "admin") {
    returns = await db.select().from(returnsTable).orderBy(returnsTable.createdAt);
  } else {
    returns = await db.select().from(returnsTable).where(eq(returnsTable.userId, req.user!.id));
  }
  const result = await Promise.all(returns.map(formatReturn));
  res.json(result);
});

router.post("/returns", authenticate, async (req, res): Promise<void> => {
  const parsed = CreateReturnBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const [ret] = await db.insert(returnsTable).values({
    orderId: parsed.data.orderId,
    userId: req.user!.id,
    reason: parsed.data.reason,
    description: parsed.data.description ?? null,
  }).returning();
  const result = await formatReturn(ret);
  res.status(201).json(result);
});

router.patch("/returns/:id/status", authenticate, requireRole("admin"), async (req, res): Promise<void> => {
  const params = UpdateReturnStatusParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: "Invalid id" }); return; }
  const parsed = UpdateReturnStatusBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const [ret] = await db.update(returnsTable).set({ status: parsed.data.status }).where(eq(returnsTable.id, params.data.id)).returning();
  if (!ret) { res.status(404).json({ error: "Return request not found" }); return; }
  const result = await formatReturn(ret);
  res.json(result);
});

export default router;
