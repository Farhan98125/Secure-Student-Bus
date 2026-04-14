import { pgTable, serial, varchar, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";
import { busesTable } from "./buses";

export const studentsTable = pgTable("students", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  grade: varchar("grade", { length: 20 }).notNull(),
  parentId: integer("parent_id").notNull().references(() => usersTable.id),
  busId: integer("bus_id").notNull().references(() => busesTable.id),
  stopName: varchar("stop_name", { length: 255 }).notNull(),
});

export const insertStudentSchema = createInsertSchema(studentsTable).omit({ id: true });
export type InsertStudent = z.infer<typeof insertStudentSchema>;
export type Student = typeof studentsTable.$inferSelect;
