export interface LocationDetails {
  coordinates: { lat: number; lng: number };
  photos: string[];
  placeId?: string;
}

export async function enrichWithMapsData(
  activities: Array<{ name: string; description: string }>
): Promise<Array<{ name: string; description: string } & LocationDetails>> {
  const apiKey = process.env.GOOGLE_MAPS_API_KEY || process.env.MAPS_API_KEY;
  
  if (!apiKey) {
    console.warn('Google Maps API key not configured. Returning activities without location data.');
    return activities.map(activity => ({
      ...activity,
      coordinates: { lat: 0, lng: 0 },
      photos: []
    }));
  }

  const enrichedActivities = [];

  for (const activity of activities) {
    try {
      // Search for the place using Google Places API
      const searchUrl = `https://maps.googleapis.com/maps/api/place/textsearch/json?query=${encodeURIComponent(activity.name)}&key=${apiKey}`;
      
      const searchResponse = await fetch(searchUrl);
      const searchData = await searchResponse.json();

      if (searchData.results && searchData.results.length > 0) {
        const place = searchData.results[0];
        const coordinates = {
          lat: place.geometry.location.lat,
          lng: place.geometry.location.lng
        };

        // Get place photos if available
        let photos: string[] = [];
        if (place.photos && place.photos.length > 0) {
          photos = place.photos.slice(0, 3).map((photo: any) => 
            `https://maps.googleapis.com/maps/api/place/photo?maxwidth=400&photoreference=${photo.photo_reference}&key=${apiKey}`
          );
        }

        enrichedActivities.push({
          ...activity,
          coordinates,
          photos,
          placeId: place.place_id
        });
      } else {
        // If no place found, add default coordinates
        enrichedActivities.push({
          ...activity,
          coordinates: { lat: 0, lng: 0 },
          photos: []
        });
      }
    } catch (error) {
      console.error(`Error enriching activity ${activity.name}:`, error);
      enrichedActivities.push({
        ...activity,
        coordinates: { lat: 0, lng: 0 },
        photos: []
      });
    }
  }

  return enrichedActivities;
}

export function generateMapUrl(coordinates: { lat: number; lng: number }, name: string): string {
  const apiKey = process.env.GOOGLE_MAPS_API_KEY || process.env.MAPS_API_KEY;
  if (!apiKey) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(name)}`;
  }
  
  return `https://www.google.com/maps/search/?api=1&query=${coordinates.lat},${coordinates.lng}`;
}
