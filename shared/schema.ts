import { sql } from "drizzle-orm";
import { pgTable, text, varchar, jsonb, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  firebaseUid: text("firebase_uid").notNull().unique(),
  email: text("email").notNull(),
  name: text("name").notNull(),
  photoURL: text("photo_url"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const itineraries = pgTable("itineraries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  destination: text("destination").notNull(),
  startDate: text("start_date").notNull(),
  duration: integer("duration").notNull(),
  budget: text("budget").notNull(),
  themes: jsonb("themes").$type<string[]>().notNull(),
  itineraryData: jsonb("itinerary_data").$type<{
    days: Array<{
      number: number;
      title: string;
      activities: Array<{
        time: string;
        name: string;
        description: string;
        duration: string;
        cost: string;
        coordinates?: { lat: number; lng: number };
        photos?: string[];
      }>;
    }>;
    totalCost: string;
  }>().notNull(),
  status: text("status").default("draft"), // draft, booked, completed
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const bookings = pgTable("bookings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  itineraryId: varchar("itinerary_id").references(() => itineraries.id).notNull(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  paymentDetails: jsonb("payment_details").$type<{
    cardNumber: string;
    total: string;
    currency: string;
  }>().notNull(),
  status: text("status").default("confirmed"), // confirmed, cancelled
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertItinerarySchema = createInsertSchema(itineraries).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertBookingSchema = createInsertSchema(bookings).omit({
  id: true,
  createdAt: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertItinerary = z.infer<typeof insertItinerarySchema>;
export type Itinerary = typeof itineraries.$inferSelect;
export type InsertBooking = z.infer<typeof insertBookingSchema>;
export type Booking = typeof bookings.$inferSelect;
