import type { Express, Request } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { verifyIdToken } from "./services/firebase";
import { generateItinerary, adjustItinerary } from "./services/gemini";
import { enrichWithMapsData } from "./services/maps";
import { insertUserSchema, insertItinerarySchema, insertBookingSchema, type User } from "@shared/schema";

// Extend Express Request type to include user
declare global {
  namespace Express {
    interface Request {
      user?: User;
    }
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Middleware to verify Firebase authentication
  const authenticateUser = async (req: any, res: any, next: any) => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'No authentication token provided' });
      }

      const idToken = authHeader.split('Bearer ')[1];
      const decodedToken = await verifyIdToken(idToken);
      
      // Get or create user in our database
      let user = await storage.getUserByFirebaseUid(decodedToken.uid);
      if (!user) {
        const userData = insertUserSchema.parse({
          firebaseUid: decodedToken.uid,
          email: decodedToken.email || '',
          name: decodedToken.name || 'Anonymous User',
          photoURL: decodedToken.picture || null,
        });
        user = await storage.createUser(userData);
      }

      req.user = user;
      next();
    } catch (error) {
      console.error('Authentication error:', error);
      res.status(401).json({ message: 'Invalid authentication token' });
    }
  };

  // Generate itinerary
  app.post('/api/itinerary', authenticateUser, async (req, res) => {
    try {
      const { destination, startDate, duration, budget, themes } = req.body;
      
      if (!destination || !startDate || !duration || !budget || !themes) {
        return res.status(400).json({ message: 'Missing required fields' });
      }

      // Generate itinerary using Gemini AI
      const itineraryData = await generateItinerary({
        destination,
        startDate,
        duration: parseInt(duration),
        budget,
        themes
      });

      // Enrich activities with Google Maps data
      const allActivities = itineraryData.days.flatMap(day => day.activities);
      const enrichedActivities = await enrichWithMapsData(allActivities);

      // Map enriched data back to days structure
      let activityIndex = 0;
      const enrichedDays = itineraryData.days.map(day => ({
        ...day,
        activities: day.activities.map((activity) => {
          const enriched = enrichedActivities[activityIndex];
          activityIndex++;
          return {
            ...activity,
            coordinates: enriched.coordinates,
            photos: enriched.photos
          };
        })
      }));

      const enrichedItineraryData = {
        ...itineraryData,
        days: enrichedDays
      };

      // Save to database
      const itineraryRecord = insertItinerarySchema.parse({
        userId: req.user.id,
        destination,
        startDate,
        duration: parseInt(duration),
        budget,
        themes,
        itineraryData: enrichedItineraryData
      });

      const savedItinerary = await storage.createItinerary(itineraryRecord);

      res.json({
        id: savedItinerary.id,
        ...enrichedItineraryData
      });
    } catch (error) {
      console.error('Error generating itinerary:', error);
      res.status(500).json({ message: 'Failed to generate itinerary' });
    }
  });

  // Adjust existing itinerary
  app.post('/api/itinerary/:id/adjust', authenticateUser, async (req, res) => {
    try {
      const { id } = req.params;
      const { adjustmentRequest } = req.body;

      if (!adjustmentRequest) {
        return res.status(400).json({ message: 'Adjustment request is required' });
      }

      const existingItinerary = await storage.getItinerary(id);
      if (!existingItinerary || existingItinerary.userId !== req.user.id) {
        return res.status(404).json({ message: 'Itinerary not found' });
      }

      // Adjust itinerary using Gemini AI
      const adjustedData = await adjustItinerary(
        existingItinerary.itineraryData,
        adjustmentRequest
      );

      // Re-enrich with Maps data
      const allActivities = adjustedData.days.flatMap(day => day.activities);
      const enrichedActivities = await enrichWithMapsData(allActivities);

      let activityIndex = 0;
      const enrichedDays = adjustedData.days.map(day => ({
        ...day,
        activities: day.activities.map((activity) => {
          const enriched = enrichedActivities[activityIndex];
          activityIndex++;
          return {
            ...activity,
            coordinates: enriched.coordinates,
            photos: enriched.photos
          };
        })
      }));

      const finalAdjustedData = {
        ...adjustedData,
        days: enrichedDays
      };

      // Update in database
      const updatedItinerary = await storage.updateItinerary(id, {
        itineraryData: finalAdjustedData
      });

      res.json({
        id: updatedItinerary?.id,
        ...finalAdjustedData
      });
    } catch (error) {
      console.error('Error adjusting itinerary:', error);
      res.status(500).json({ message: 'Failed to adjust itinerary' });
    }
  });

  // Get user's itineraries
  app.get('/api/itineraries', authenticateUser, async (req, res) => {
    try {
      const itineraries = await storage.getItinerariesByUser(req.user.id);
      res.json(itineraries);
    } catch (error) {
      console.error('Error fetching itineraries:', error);
      res.status(500).json({ message: 'Failed to fetch itineraries' });
    }
  });

  // Book an itinerary
  app.post('/api/book', authenticateUser, async (req, res) => {
    try {
      const { itineraryId, paymentDetails } = req.body;

      if (!itineraryId || !paymentDetails) {
        return res.status(400).json({ message: 'Missing required fields' });
      }

      const itinerary = await storage.getItinerary(itineraryId);
      if (!itinerary || itinerary.userId !== req.user.id) {
        return res.status(404).json({ message: 'Itinerary not found' });
      }

      // Create booking record
      const bookingData = insertBookingSchema.parse({
        itineraryId,
        userId: req.user.id,
        paymentDetails
      });

      const booking = await storage.createBooking(bookingData);

      // Update itinerary status to booked
      await storage.updateItinerary(itineraryId, { status: "booked" });

      res.json({
        bookingId: booking.id,
        status: 'confirmed',
        message: 'Booking confirmed successfully'
      });
    } catch (error) {
      console.error('Error processing booking:', error);
      res.status(500).json({ message: 'Failed to process booking' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
