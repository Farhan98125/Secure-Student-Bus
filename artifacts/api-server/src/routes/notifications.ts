import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, notificationsTable } from "@workspace/db";

const router: IRouter = Router();

router.get("/notifications", async (req, res): Promise<void> => {
  const userId = (req.session as any)?.userId;
  if (!userId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  const notifications = await db
    .select()
    .from(notificationsTable)
    .where(eq(notificationsTable.parentId, userId))
    .orderBy(desc(notificationsTable.timestamp));

  res.json(
    notifications.map((n) => ({
      id: n.id,
      parentId: n.parentId,
      studentName: n.studentName,
      message: n.message,
      eventType: n.eventType,
      timestamp: n.timestamp?.toISOString() || "",
      read: n.read,
    })),
  );
});

router.get("/notifications/unread-count", async (req, res): Promise<void> => {
  const userId = (req.session as any)?.userId;
  if (!userId) {
    res.json({ count: 0 });
    return;
  }

  const notifications = await db
    .select()
    .from(notificationsTable)
    .where(eq(notificationsTable.parentId, userId));

  const unread = notifications.filter((n) => !n.read).length;
  res.json({ count: unread });
});

export default router;
