# AI-Powered Trip Planner

## Overview

This is a full-stack AI-powered personalized trip planner application built for EaseMyTrip. The application creates dynamic, end-to-end itineraries tailored to individual budgets, interests, and real-time conditions. Users can input their travel preferences and receive AI-generated itineraries that can be adjusted in real-time and booked through a simulated booking system.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Library**: shadcn/ui components built on Radix UI primitives for consistent, accessible design
- **Styling**: Tailwind CSS for utility-first styling with custom design tokens
- **State Management**: TanStack Query for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Authentication**: Firebase Authentication with Google Sign-In integration

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Session Management**: In-memory storage with interface for future database integration
- **API Design**: RESTful endpoints with proper authentication middleware

### Data Storage Solutions
- **Database**: PostgreSQL configured through Drizzle with schema-first approach
- **ORM**: Drizzle ORM with Zod validation for type safety
- **Schema**: Users, itineraries, and bookings tables with proper relationships
- **Connection**: Neon Database serverless PostgreSQL

### Authentication and Authorization
- **Provider**: Firebase Authentication for user management
- **Strategy**: Google OAuth sign-in with JWT token verification
- **Session**: Firebase ID tokens verified server-side with Firebase Admin SDK
- **Middleware**: Express middleware for protected route authentication

## External Dependencies

### AI and Machine Learning
- **Google Gemini API**: Natural language processing for itinerary generation and adjustments
- **Integration**: Structured prompts for consistent JSON responses containing travel plans

### Maps and Location Services
- **Google Maps API**: Location enrichment, coordinates, travel times, and photos
- **Features**: Place search, photo retrieval, and geographical data enhancement

### Database and Infrastructure
- **Neon Database**: Serverless PostgreSQL hosting
- **Firebase**: Authentication services and user management
- **Drizzle Kit**: Database migrations and schema management

### Frontend Libraries
- **React Ecosystem**: React Hook Form for form handling, React Query for data fetching
- **UI Components**: Comprehensive shadcn/ui component library with Radix UI primitives
- **Styling**: Tailwind CSS with PostCSS for processing
- **Icons**: React Icons library for consistent iconography

### Development Tools
- **Build Tool**: Vite with React plugin and TypeScript support
- **Replit Integration**: Development banner and cartographer plugins
- **Error Handling**: Runtime error overlay for development debugging