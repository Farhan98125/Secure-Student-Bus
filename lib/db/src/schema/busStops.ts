import { pgTable, serial, varchar, integer, doublePrecision } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { busesTable } from "./buses";

export const busStopsTable = pgTable("bus_stops", {
  id: serial("id").primaryKey(),
  busId: integer("bus_id").notNull().references(() => busesTable.id),
  name: varchar("name", { length: 255 }).notNull(),
  lat: doublePrecision("lat").notNull(),
  lng: doublePrecision("lng").notNull(),
  order: integer("stop_order").notNull(),
});

export const insertBusStopSchema = createInsertSchema(busStopsTable).omit({ id: true });
export type InsertBusStop = z.infer<typeof insertBusStopSchema>;
export type BusStop = typeof busStopsTable.$inferSelect;
