import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, busesTable, busStopsTable, studentsTable, tripEventsTable, notificationsTable } from "@workspace/db";
import {
  CreateBusBody,
  GetBusParams,
  MarkPickupParams,
  MarkPickupBody,
  MarkDropoffParams,
  MarkDropoffBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/buses", async (_req, res): Promise<void> => {
  const buses = await db.select().from(busesTable);
  const allStops = await db.select().from(busStopsTable);
  const allStudents = await db.select().from(studentsTable);

  const result = buses.map((bus) => {
    const stops = allStops
      .filter((s) => s.busId === bus.id)
      .sort((a, b) => a.order - b.order)
      .map((s) => ({ id: s.id, name: s.name, lat: s.lat, lng: s.lng, order: s.order }));
    const studentCount = allStudents.filter((s) => s.busId === bus.id).length;
    return {
      id: bus.id,
      busNumber: bus.busNumber,
      driverName: bus.driverName,
      route: bus.route,
      stops,
      capacity: bus.capacity,
      currentStudentCount: studentCount,
      status: bus.status,
    };
  });

  res.json(result);
});

router.post("/buses", async (req, res): Promise<void> => {
  const parsed = CreateBusBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [bus] = await db.insert(busesTable).values(parsed.data).returning();

  res.status(201).json({
    id: bus.id,
    busNumber: bus.busNumber,
    driverName: bus.driverName,
    route: bus.route,
    stops: [],
    capacity: bus.capacity,
    currentStudentCount: 0,
    status: bus.status,
  });
});

router.get("/buses/:busId", async (req, res): Promise<void> => {
  const params = GetBusParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [bus] = await db.select().from(busesTable).where(eq(busesTable.id, params.data.busId));
  if (!bus) {
    res.status(404).json({ error: "Bus not found" });
    return;
  }

  const stops = await db
    .select()
    .from(busStopsTable)
    .where(eq(busStopsTable.busId, bus.id));

  const students = await db
    .select()
    .from(studentsTable)
    .where(eq(studentsTable.busId, bus.id));

  res.json({
    id: bus.id,
    busNumber: bus.busNumber,
    driverName: bus.driverName,
    route: bus.route,
    stops: stops.sort((a, b) => a.order - b.order).map((s) => ({
      id: s.id,
      name: s.name,
      lat: s.lat,
      lng: s.lng,
      order: s.order,
    })),
    capacity: bus.capacity,
    currentStudentCount: students.length,
    status: bus.status,
  });
});

router.post("/buses/:busId/pickup", async (req, res): Promise<void> => {
  const params = MarkPickupParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const body = MarkPickupBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const [student] = await db
    .select()
    .from(studentsTable)
    .where(eq(studentsTable.id, body.data.studentId));

  if (!student) {
    res.status(404).json({ error: "Student not found" });
    return;
  }

  const now = new Date();
  const otp = Math.floor(1000 + Math.random() * 9000).toString();

  const [event] = await db
    .insert(tripEventsTable)
    .values({
      studentId: body.data.studentId,
      busId: params.data.busId,
      eventType: "pickup",
      location: body.data.location,
      timestamp: now,
    })
    .returning();

  await db.insert(notificationsTable).values({
    parentId: student.parentId,
    studentName: student.name,
    message: `OTP ${otp}: Your child ${student.name} has been picked up from ${body.data.location} at ${now.toLocaleTimeString()}. Use this OTP like Rapido-style confirmation for this trip.`,
    eventType: "pickup",
    timestamp: now,
  });

  await db.update(busesTable).set({ status: "in_transit" }).where(eq(busesTable.id, params.data.busId));

  res.json({
    id: event.id,
    studentId: event.studentId,
    studentName: student.name,
    busId: event.busId,
    eventType: event.eventType,
    location: event.location,
    timestamp: event.timestamp?.toISOString() || now.toISOString(),
  });
});

router.post("/buses/:busId/dropoff", async (req, res): Promise<void> => {
  const params = MarkDropoffParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const body = MarkDropoffBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const [student] = await db
    .select()
    .from(studentsTable)
    .where(eq(studentsTable.id, body.data.studentId));

  if (!student) {
    res.status(404).json({ error: "Student not found" });
    return;
  }

  const now = new Date();

  const [event] = await db
    .insert(tripEventsTable)
    .values({
      studentId: body.data.studentId,
      busId: params.data.busId,
      eventType: "dropoff",
      location: body.data.location,
      timestamp: now,
    })
    .returning();

  await db.insert(notificationsTable).values({
    parentId: student.parentId,
    studentName: student.name,
    message: `Your child ${student.name} has arrived and was dropped off at ${body.data.location} at ${now.toLocaleTimeString()}. Please reach the stop on time for pickup.`,
    eventType: "dropoff",
    timestamp: now,
  });

  res.json({
    id: event.id,
    studentId: event.studentId,
    studentName: student.name,
    busId: event.busId,
    eventType: event.eventType,
    location: event.location,
    timestamp: event.timestamp?.toISOString() || now.toISOString(),
  });
});

export default router;
