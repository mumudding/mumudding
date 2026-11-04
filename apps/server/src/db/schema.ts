import { integer, pgTable, varchar } from "drizzle-orm/pg-core";

export const universities = pgTable("universities", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),

  name: varchar("name", { length: 100 }).notNull(),

  code: varchar("code", { length: 50 }).notNull().unique(),
});
