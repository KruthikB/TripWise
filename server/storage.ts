import { type User, type InsertUser, type Itinerary, type InsertItinerary, type Booking, type InsertBooking } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByFirebaseUid(firebaseUid: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Itinerary operations
  getItinerary(id: string): Promise<Itinerary | undefined>;
  getItinerariesByUser(userId: string): Promise<Itinerary[]>;
  createItinerary(itinerary: InsertItinerary): Promise<Itinerary>;
  updateItinerary(id: string, updates: Partial<InsertItinerary>): Promise<Itinerary | undefined>;

  // Booking operations
  getBooking(id: string): Promise<Booking | undefined>;
  getBookingsByUser(userId: string): Promise<Booking[]>;
  createBooking(booking: InsertBooking): Promise<Booking>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private itineraries: Map<string, Itinerary>;
  private bookings: Map<string, Booking>;

  constructor() {
    this.users = new Map();
    this.itineraries = new Map();
    this.bookings = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByFirebaseUid(firebaseUid: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.firebaseUid === firebaseUid,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id,
      photoURL: insertUser.photoURL || null,
      createdAt: new Date()
    };
    this.users.set(id, user);
    return user;
  }

  async getItinerary(id: string): Promise<Itinerary | undefined> {
    return this.itineraries.get(id);
  }

  async getItinerariesByUser(userId: string): Promise<Itinerary[]> {
    return Array.from(this.itineraries.values()).filter(
      (itinerary) => itinerary.userId === userId,
    );
  }

  async createItinerary(insertItinerary: InsertItinerary): Promise<Itinerary> {
    const id = randomUUID();
    const itinerary: Itinerary = {
      ...insertItinerary,
      id,
      themes: Array.from(insertItinerary.themes),
      status: "draft",
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.itineraries.set(id, itinerary);
    return itinerary;
  }

  async updateItinerary(id: string, updates: Partial<InsertItinerary>): Promise<Itinerary | undefined> {
    const existing = this.itineraries.get(id);
    if (!existing) return undefined;

    const updated: Itinerary = {
      ...existing,
      ...updates,
      themes: updates.themes ? Array.from(updates.themes) : existing.themes,
      updatedAt: new Date(),
    };
    this.itineraries.set(id, updated);
    return updated;
  }

  async getBooking(id: string): Promise<Booking | undefined> {
    return this.bookings.get(id);
  }

  async getBookingsByUser(userId: string): Promise<Booking[]> {
    return Array.from(this.bookings.values()).filter(
      (booking) => booking.userId === userId,
    );
  }

  async createBooking(insertBooking: InsertBooking): Promise<Booking> {
    const id = randomUUID();
    const booking: Booking = {
      ...insertBooking,
      id,
      status: "confirmed",
      createdAt: new Date(),
    };
    this.bookings.set(id, booking);
    return booking;
  }
}

export const storage = new MemStorage();
