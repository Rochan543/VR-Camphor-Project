import { Router, type IRouter } from "express";
import { eq, or, desc, sql } from "drizzle-orm";
import { db, chatMessagesTable, usersTable } from "@workspace/db";
import { authenticate, requireRole } from "../middlewares/authenticate";
import { SendChatMessageBody, GetChatThreadParams } from "@workspace/api-zod";

const router: IRouter = Router();

function formatMsg(m: typeof chatMessagesTable.$inferSelect) {
  return {
    id: m.id,
    senderId: m.senderId,
    senderName: m.senderName,
    senderRole: m.senderRole,
    recipientId: m.recipientId ?? null,
    message: m.message,
    createdAt: m.createdAt.toISOString(),
  };
}

// Get chat messages for current user (or admin sees all in thread)
router.get("/chat/messages", authenticate, async (req, res): Promise<void> => {
  const userId = req.user!.id;
  let msgs;
  if (req.user!.role === "admin") {
    msgs = await db.select().from(chatMessagesTable).orderBy(chatMessagesTable.createdAt);
  } else {
    msgs = await db.select().from(chatMessagesTable)
      .where(or(eq(chatMessagesTable.senderId, userId), eq(chatMessagesTable.recipientId, userId)))
      .orderBy(chatMessagesTable.createdAt);
  }
  res.json(msgs.map(formatMsg));
});

router.post("/chat/messages", authenticate, async (req, res): Promise<void> => {
  const parsed = SendChatMessageBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const [msg] = await db.insert(chatMessagesTable).values({
    senderId: req.user!.id,
    senderName: req.user!.name,
    senderRole: req.user!.role,
    recipientId: parsed.data.recipientId ?? null,
    message: parsed.data.message,
  }).returning();
  res.status(201).json(formatMsg(msg));
});

// Admin: list all chat threads
router.get("/chat/threads", authenticate, requireRole("admin"), async (req, res): Promise<void> => {
  const users = await db.select({ id: usersTable.id, name: usersTable.name, role: usersTable.role }).from(usersTable)
    .where(or(eq(usersTable.role, "user"), eq(usersTable.role, "wholesale")));
  const threads = [];
  for (const u of users) {
    const [last] = await db.select().from(chatMessagesTable)
      .where(or(eq(chatMessagesTable.senderId, u.id), eq(chatMessagesTable.recipientId, u.id)))
      .orderBy(desc(chatMessagesTable.createdAt)).limit(1);
    if (last) {
      const unread = await db.select({ count: sql<number>`count(*)` }).from(chatMessagesTable)
        .where(eq(chatMessagesTable.senderId, u.id));
      threads.push({
        userId: u.id,
        userName: u.name,
        userRole: u.role,
        lastMessage: last.message,
        unreadCount: Number(unread[0]?.count ?? 0),
        updatedAt: last.createdAt.toISOString(),
      });
    }
  }
  res.json(threads);
});

// Admin: get messages for a specific user thread
router.get("/chat/threads/:userId", authenticate, requireRole("admin"), async (req, res): Promise<void> => {
  const params = GetChatThreadParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: "Invalid userId" }); return; }
  const msgs = await db.select().from(chatMessagesTable)
    .where(or(eq(chatMessagesTable.senderId, params.data.userId), eq(chatMessagesTable.recipientId, params.data.userId)))
    .orderBy(chatMessagesTable.createdAt);
  res.json(msgs.map(formatMsg));
});

export default router;
