import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { onAuthStateChanged } from "firebase/auth";
import { auth, handleRedirectResult, signOutUser, getCurrentUserToken } from "@/lib/firebase";
import { apiRequest, queryClient } from "@/lib/queryClient";
import AuthModal from "@/components/auth-modal";
import TripPlanningForm from "@/components/trip-planning-form";
import ItineraryDisplay from "@/components/itinerary-display";
import AdjustmentModal from "@/components/adjustment-modal";
import BookingModal from "@/components/booking-modal";
import { Button } from "@/components/ui/button";
import { FaPlane, FaUser, FaSignOutAlt } from "react-icons/fa";

export default function Home() {
  const [user, setUser] = useState<any>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [adjustmentModalOpen, setAdjustmentModalOpen] = useState(false);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [currentItinerary, setCurrentItinerary] = useState<any>(null);
  const { toast } = useToast();

  // Handle Firebase auth state changes
  useEffect(() => {
    if (!auth) {
      console.warn('Firebase not configured. Authentication features disabled.');
      return () => {}; // Return empty cleanup function
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        setAuthModalOpen(false);
      } else {
        setUser(null);
      }
    });

    // Handle redirect result from Google Sign-In
    handleRedirectResult().then((result) => {
      if (result?.user) {
        toast({
          title: "Signed in successfully",
          description: `Welcome, ${result.user.displayName || 'User'}!`,
        });
      }
    }).catch((error) => {
      console.error("Redirect result error:", error);
    });

    return () => unsubscribe();
  }, [toast]);

  // Generate itinerary mutation
  const generateItineraryMutation = useMutation({
    mutationFn: async (data: any) => {
      const token = await getCurrentUserToken();
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const response = await fetch('/api/itinerary', {
        method: 'POST',
        headers,
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error('Failed to generate itinerary');
      }

      return response.json();
    },
    onSuccess: (data) => {
      setCurrentItinerary(data);
      toast({
        title: "Itinerary generated!",
        description: "Your personalized trip plan is ready.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to generate itinerary. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Adjust itinerary mutation
  const adjustItineraryMutation = useMutation({
    mutationFn: async ({ itineraryId, adjustmentRequest }: { itineraryId: string, adjustmentRequest: string }) => {
      const token = await getCurrentUserToken();
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const response = await fetch(`/api/itinerary/${itineraryId}/adjust`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ adjustmentRequest }),
      });

      if (!response.ok) {
        throw new Error('Failed to adjust itinerary');
      }

      return response.json();
    },
    onSuccess: (data) => {
      setCurrentItinerary(data);
      setAdjustmentModalOpen(false);
      toast({
        title: "Itinerary updated!",
        description: "Your trip plan has been adjusted.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to adjust itinerary. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Book trip mutation
  const bookTripMutation = useMutation({
    mutationFn: async (paymentDetails: any) => {
      const token = await getCurrentUserToken();
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const response = await fetch('/api/book', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          itineraryId: currentItinerary?.id,
          paymentDetails,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to process booking');
      }

      return response.json();
    },
    onSuccess: (data) => {
      setBookingModalOpen(false);
      toast({
        title: "Booking confirmed!",
        description: "Check your email for details.",
        duration: 5000,
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to process booking. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSignOut = async () => {
    try {
      await signOutUser();
      setUser(null);
      setCurrentItinerary(null);
      toast({
        title: "Signed out",
        description: "You have been signed out successfully.",
      });
    } catch (error) {
      console.error("Sign out error:", error);
    }
  };

  const handleTripSubmit = (data: any) => {
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    generateItineraryMutation.mutate(data);
  };

  const handleAdjustment = (adjustmentRequest: string) => {
    if (currentItinerary?.id) {
      adjustItineraryMutation.mutate({
        itineraryId: currentItinerary.id,
        adjustmentRequest,
      });
    }
  };

  const handleBooking = (paymentDetails: any) => {
    bookTripMutation.mutate(paymentDetails);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <FaPlane className="text-primary text-2xl" />
              <span className="text-xl font-bold">EaseMyTrip</span>
            </div>
            
            <nav className="hidden md:flex items-center space-x-6">
              <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">Destinations</a>
              <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">My Trips</a>
              <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">Support</a>
            </nav>
            
            <div className="flex items-center space-x-4">
              {user ? (
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                    {user.photoURL ? (
                      <img src={user.photoURL} alt="Profile" className="w-8 h-8 rounded-full" />
                    ) : (
                      <FaUser className="text-primary-foreground text-sm" />
                    )}
                  </div>
                  <span className="hidden sm:inline" data-testid="text-username">
                    {user.displayName || 'User'}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleSignOut}
                    data-testid="button-sign-out"
                  >
                    <FaSignOutAlt />
                  </Button>
                </div>
              ) : (
                <Button
                  onClick={() => setAuthModalOpen(true)}
                  data-testid="button-sign-in"
                >
                  Sign In
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <div 
            className="relative h-64 sm:h-80 rounded-2xl overflow-hidden mb-8"
            style={{
              backgroundImage: "url('https://images.unsplash.com/photo-1469474968028-56623f02e42e?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1920&h=800')",
              backgroundSize: "cover",
              backgroundPosition: "center"
            }}
          >
            <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center">
              <div className="text-center text-white">
                <h1 className="text-4xl sm:text-6xl font-bold mb-4">Plan Your Dream Trip</h1>
                <p className="text-xl sm:text-2xl opacity-90">AI-powered personalized itineraries tailored just for you</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Trip Planning Form */}
          <TripPlanningForm
            onSubmit={handleTripSubmit}
            isLoading={generateItineraryMutation.isPending}
          />
          
          {/* Itinerary Display */}
          <ItineraryDisplay
            itinerary={currentItinerary}
            isLoading={generateItineraryMutation.isPending}
            onAdjust={() => setAdjustmentModalOpen(true)}
            onBook={() => setBookingModalOpen(true)}
          />
        </div>
      </main>

      {/* Modals */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
      />
      
      <AdjustmentModal
        isOpen={adjustmentModalOpen}
        onClose={() => setAdjustmentModalOpen(false)}
        onApply={handleAdjustment}
        isLoading={adjustItineraryMutation.isPending}
      />
      
      <BookingModal
        isOpen={bookingModalOpen}
        onClose={() => setBookingModalOpen(false)}
        onConfirm={handleBooking}
        itinerary={currentItinerary}
        isLoading={bookTripMutation.isPending}
      />
    </div>
  );
}
