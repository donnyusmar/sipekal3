import { pgTable, text, timestamp, uuid, varchar, integer } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  name: varchar("name", { length: 255 }).notNull(),
  password: text("password").notNull(),
  role: varchar("role", { length: 50 }).notNull().default("user"), // admin, user, teknisi
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const tickets = pgTable("tickets", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description").notNull(),
  location: varchar("location", { length: 255 }).notNull(),
  priority: varchar("priority", { length: 50 }).notNull().default("normal"), // low, normal, high, urgent
  status: varchar("status", { length: 50 }).notNull().default("menunggu"), // menunggu, menunggu_verifikasi, sedang_diproses, selesai, ditolak
  imageUrl: text("image_url"),
  notes: text("notes"),

  // Relations
  reporterId: uuid("reporter_id").references(() => users.id).notNull(),
  assigneeId: uuid("assignee_id").references(() => users.id),

  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
  resolvedAt: timestamp("resolved_at"),
});
