import { pgTable, serial, varchar, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const busesTable = pgTable("buses", {
  id: serial("id").primaryKey(),
  busNumber: varchar("bus_number", { length: 50 }).notNull(),
  driverName: varchar("driver_name", { length: 255 }).notNull(),
  route: varchar("route", { length: 255 }).notNull(),
  capacity: integer("capacity").notNull().default(40),
  status: varchar("status", { length: 20 }).notNull().default("idle"),
});

export const insertBusSchema = createInsertSchema(busesTable).omit({ id: true });
export type InsertBus = z.infer<typeof insertBusSchema>;
export type Bus = typeof busesTable.$inferSelect;
