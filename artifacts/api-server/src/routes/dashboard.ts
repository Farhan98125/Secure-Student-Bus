import { Router, type IRouter } from "express";
import { desc, eq } from "drizzle-orm";
import { db, busesTable, studentsTable, usersTable, tripEventsTable } from "@workspace/db";

const router: IRouter = Router();

router.get("/dashboard/summary", async (_req, res): Promise<void> => {
  const buses = await db.select().from(busesTable);
  const students = await db.select().from(studentsTable);
  const parents = await db.select().from(usersTable).where(eq(usersTable.role, "parent"));
  const events = await db.select().from(tripEventsTable);

  const activeBuses = buses.filter((b) => b.status === "in_transit").length;

  const studentsOnBus = new Set<number>();
  const studentsDroppedOff = new Set<number>();

  const studentEvents = new Map<number, typeof events>();
  for (const event of events) {
    if (!studentEvents.has(event.studentId)) {
      studentEvents.set(event.studentId, []);
    }
    studentEvents.get(event.studentId)!.push(event);
  }

  for (const [studentId, evts] of studentEvents) {
    const sorted = evts.sort((a, b) => {
      const ta = a.timestamp ? new Date(a.timestamp).getTime() : 0;
      const tb = b.timestamp ? new Date(b.timestamp).getTime() : 0;
      return tb - ta;
    });
    if (sorted[0]?.eventType === "pickup") {
      studentsOnBus.add(studentId);
    } else if (sorted[0]?.eventType === "dropoff") {
      studentsDroppedOff.add(studentId);
    }
  }

  res.json({
    totalBuses: buses.length,
    activeBuses,
    totalStudents: students.length,
    studentsOnBus: studentsOnBus.size,
    studentsDroppedOff: studentsDroppedOff.size,
    totalParents: parents.length,
  });
});

router.get("/dashboard/recent-activity", async (_req, res): Promise<void> => {
  const events = await db
    .select()
    .from(tripEventsTable)
    .orderBy(desc(tripEventsTable.timestamp))
    .limit(20);

  const students = await db.select().from(studentsTable);
  const buses = await db.select().from(busesTable);

  const result = events.map((e) => {
    const student = students.find((s) => s.id === e.studentId);
    const bus = buses.find((b) => b.id === e.busId);
    return {
      id: e.id,
      studentName: student?.name || "Unknown",
      busNumber: bus?.busNumber || "Unknown",
      eventType: e.eventType,
      location: e.location,
      timestamp: e.timestamp?.toISOString() || "",
    };
  });

  res.json(result);
});

export default router;
