import { Router, type IRouter } from "express";
import { eq, ilike, and, desc } from "drizzle-orm";
import { db, studentsTable, usersTable, busesTable, tripEventsTable } from "@workspace/db";
import {
  CreateStudentBody,
  GetStudentParams,
  ListStudentsQueryParams,
  GetStudentStatusParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/students", async (req, res): Promise<void> => {
  const params = ListStudentsQueryParams.safeParse(req.query);

  const conditions = [];
  if (params.success && params.data.parentId) {
    conditions.push(eq(studentsTable.parentId, params.data.parentId));
  }
  if (params.success && params.data.search) {
    conditions.push(ilike(studentsTable.name, `%${params.data.search}%`));
  }

  const students = conditions.length > 0
    ? await db.select().from(studentsTable).where(and(...conditions))
    : await db.select().from(studentsTable);

  const users = await db.select().from(usersTable);
  const buses = await db.select().from(busesTable);

  const result = students.map((s) => {
    const parent = users.find((u) => u.id === s.parentId);
    const bus = buses.find((b) => b.id === s.busId);
    return {
      id: s.id,
      name: s.name,
      grade: s.grade,
      parentId: s.parentId,
      parentName: parent?.fullName || "Unknown",
      busId: s.busId,
      busNumber: bus?.busNumber || "Unknown",
      stopName: s.stopName,
    };
  });

  res.json(result);
});

router.post("/students", async (req, res): Promise<void> => {
  const parsed = CreateStudentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [student] = await db.insert(studentsTable).values(parsed.data).returning();

  const [parent] = await db.select().from(usersTable).where(eq(usersTable.id, student.parentId));
  const [bus] = await db.select().from(busesTable).where(eq(busesTable.id, student.busId));

  res.status(201).json({
    id: student.id,
    name: student.name,
    grade: student.grade,
    parentId: student.parentId,
    parentName: parent?.fullName || "Unknown",
    busId: student.busId,
    busNumber: bus?.busNumber || "Unknown",
    stopName: student.stopName,
  });
});

router.get("/students/:studentId", async (req, res): Promise<void> => {
  const params = GetStudentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [student] = await db
    .select()
    .from(studentsTable)
    .where(eq(studentsTable.id, params.data.studentId));

  if (!student) {
    res.status(404).json({ error: "Student not found" });
    return;
  }

  const [parent] = await db.select().from(usersTable).where(eq(usersTable.id, student.parentId));
  const [bus] = await db.select().from(busesTable).where(eq(busesTable.id, student.busId));

  const events = await db
    .select()
    .from(tripEventsTable)
    .where(eq(tripEventsTable.studentId, student.id))
    .orderBy(desc(tripEventsTable.timestamp));

  const lastEvent = events[0];
  let status: "waiting" | "on_bus" | "dropped_off" = "waiting";
  if (lastEvent) {
    status = lastEvent.eventType === "pickup" ? "on_bus" : "dropped_off";
  }

  res.json({
    id: student.id,
    name: student.name,
    grade: student.grade,
    parentName: parent?.fullName || "Unknown",
    busNumber: bus?.busNumber || "Unknown",
    stopName: student.stopName,
    status,
    lastEvent: lastEvent
      ? {
          id: lastEvent.id,
          studentId: lastEvent.studentId,
          studentName: student.name,
          busId: lastEvent.busId,
          eventType: lastEvent.eventType,
          location: lastEvent.location,
          timestamp: lastEvent.timestamp?.toISOString() || "",
        }
      : undefined,
  });
});

router.get("/students/:studentId/status", async (req, res): Promise<void> => {
  const params = GetStudentStatusParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [student] = await db
    .select()
    .from(studentsTable)
    .where(eq(studentsTable.id, params.data.studentId));

  if (!student) {
    res.status(404).json({ error: "Student not found" });
    return;
  }

  const [bus] = await db.select().from(busesTable).where(eq(busesTable.id, student.busId));

  const events = await db
    .select()
    .from(tripEventsTable)
    .where(eq(tripEventsTable.studentId, student.id))
    .orderBy(desc(tripEventsTable.timestamp));

  const lastPickup = events.find((e) => e.eventType === "pickup");
  const lastDropoff = events.find((e) => e.eventType === "dropoff");

  let isOnBus = false;
  if (lastPickup && (!lastDropoff || (lastPickup.timestamp && lastDropoff.timestamp && lastPickup.timestamp > lastDropoff.timestamp))) {
    isOnBus = true;
  }

  res.json({
    studentId: student.id,
    studentName: student.name,
    isOnBus,
    busNumber: bus?.busNumber || "Unknown",
    lastPickupTime: lastPickup?.timestamp?.toISOString(),
    lastPickupLocation: lastPickup?.location,
    lastDropoffTime: lastDropoff?.timestamp?.toISOString(),
    lastDropoffLocation: lastDropoff?.location,
  });
});

export default router;
