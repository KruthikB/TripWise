import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FaRoute, FaMap, FaSlidersH, FaCreditCard, FaMapMarkerAlt, FaClock, FaEuroSign, FaCalendar, FaDollarSign, FaUsers, FaChevronDown } from "react-icons/fa";

interface Activity {
  time: string;
  name: string;
  description: string;
  duration: string;
  cost: string;
  coordinates?: { lat: number; lng: number };
  photos?: string[];
}

interface Day {
  number: number;
  title: string;
  activities: Activity[];
}

interface ItineraryData {
  id?: string;
  days: Day[];
  totalCost: string;
  destination?: string;
  duration?: number;
  budget?: string;
}

interface ItineraryDisplayProps {
  itinerary: ItineraryData | null;
  isLoading: boolean;
  onAdjust: () => void;
  onBook: () => void;
}

const getTimeStyle = (time: string) => {
  switch (time.toLowerCase()) {
    case 'morning':
      return 'bg-accent/20 text-accent-foreground';
    case 'afternoon':
      return 'bg-secondary/20 text-secondary';
    case 'evening':
      return 'bg-purple-100 text-purple-800';
    default:
      return 'bg-muted text-muted-foreground';
  }
};

const generateMapUrl = (coordinates?: { lat: number; lng: number }, name?: string) => {
  if (coordinates && coordinates.lat !== 0 && coordinates.lng !== 0) {
    return `https://www.google.com/maps/search/?api=1&query=${coordinates.lat},${coordinates.lng}`;
  }
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(name || '')}`;
};

export default function ItineraryDisplay({ itinerary, isLoading, onAdjust, onBook }: ItineraryDisplayProps) {
  if (isLoading) {
    return (
      <Card className="w-full">
        <CardContent className="p-8 text-center">
          <div className="animate-spin w-12 h-12 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">AI is crafting your perfect itinerary...</h3>
          <p className="text-muted-foreground">This may take a few moments</p>
        </CardContent>
      </Card>
    );
  }

  if (!itinerary) {
    return (
      <Card className="w-full">
        <CardContent className="p-8 text-center">
          <FaRoute className="text-muted-foreground text-6xl mb-4 mx-auto" />
          <h3 className="text-xl font-semibold mb-2">Your Itinerary Awaits</h3>
          <p className="text-muted-foreground">Fill out the form to get started with your personalized trip plan</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full">
      <CardHeader className="border-b">
        <div className="flex items-center justify-between mb-4">
          <CardTitle className="flex items-center text-2xl">
            <FaMap className="text-primary mr-3" />
            {itinerary.destination || "Your Trip"}
          </CardTitle>
          <div className="flex items-center space-x-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={onAdjust}
              className="flex items-center space-x-2"
              data-testid="button-adjust-itinerary"
            >
              <FaSlidersH />
              <span>Adjust</span>
            </Button>
            <Button
              size="sm"
              onClick={onBook}
              className="flex items-center space-x-2 bg-accent text-accent-foreground hover:bg-accent/90"
              data-testid="button-book-trip"
            >
              <FaCreditCard />
              <span>Book Now</span>
            </Button>
          </div>
        </div>
        <div className="flex items-center space-x-4 text-sm text-muted-foreground">
          {itinerary.duration && (
            <span className="flex items-center">
              <FaCalendar className="mr-1" />
              {itinerary.duration} days
            </span>
          )}
          {itinerary.budget && (
            <span className="flex items-center">
              <FaDollarSign className="mr-1" />
              {itinerary.budget}
            </span>
          )}
          <span className="flex items-center">
            <FaUsers className="mr-1" />
            2 travelers
          </span>
        </div>
      </CardHeader>
      
      <CardContent className="p-6">
        <div className="space-y-6">
          {itinerary.days.slice(0, 2).map((day) => (
            <Card key={day.number} className="border">
              <CardHeader className="pb-4">
                <h3 className="text-lg font-semibold flex items-center">
                  <Badge className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold mr-3">
                    {day.number}
                  </Badge>
                  {day.title}
                </h3>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {day.activities.map((activity, index) => (
                    <div key={index} className="flex items-start space-x-3">
                      <Badge 
                        className={`${getTimeStyle(activity.time)} px-2 py-1 text-xs font-medium`}
                      >
                        {activity.time}
                      </Badge>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-medium" data-testid={`activity-name-${day.number}-${index}`}>
                            {activity.name}
                          </h4>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-primary hover:text-primary/80 text-sm"
                            onClick={() => window.open(generateMapUrl(activity.coordinates, activity.name), '_blank')}
                            data-testid={`button-view-map-${day.number}-${index}`}
                          >
                            <FaMapMarkerAlt className="mr-1" />
                            View on Map
                          </Button>
                        </div>
                        <p className="text-sm text-muted-foreground mb-2" data-testid={`activity-description-${day.number}-${index}`}>
                          {activity.description}
                        </p>
                        <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                          <span className="flex items-center">
                            <FaClock className="mr-1" />
                            {activity.duration}
                          </span>
                          <span className="flex items-center">
                            <FaEuroSign className="mr-1" />
                            {activity.cost}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
          
          {itinerary.days.length > 2 && (
            <>
              {itinerary.days.slice(2, 3).map((day) => (
                <Card key={day.number} className="border opacity-75">
                  <CardHeader>
                    <h3 className="text-lg font-semibold flex items-center">
                      <Badge className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold mr-3">
                        {day.number}
                      </Badge>
                      {day.title}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {day.activities.map(a => a.name).join(", ").substring(0, 100)}...
                    </p>
                  </CardHeader>
                </Card>
              ))}
              
              {itinerary.days.length > 3 && (
                <div className="text-center">
                  <Button
                    variant="ghost"
                    className="text-primary hover:text-primary/80 text-sm font-medium flex items-center space-x-1 mx-auto"
                    data-testid="button-view-full-itinerary"
                  >
                    <span>View Full Itinerary ({itinerary.days.length - 3} more days)</span>
                    <FaChevronDown />
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
