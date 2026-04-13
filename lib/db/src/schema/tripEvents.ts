import { pgTable, serial, varchar, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { studentsTable } from "./students";
import { busesTable } from "./buses";

export const tripEventsTable = pgTable("trip_events", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id").notNull().references(() => studentsTable.id),
  busId: integer("bus_id").notNull().references(() => busesTable.id),
  eventType: varchar("event_type", { length: 20 }).notNull(),
  location: varchar("location", { length: 255 }).notNull(),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
});

export const insertTripEventSchema = createInsertSchema(tripEventsTable).omit({ id: true });
export type InsertTripEvent = z.infer<typeof insertTripEventSchema>;
export type TripEvent = typeof tripEventsTable.$inferSelect;
