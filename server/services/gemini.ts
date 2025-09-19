import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ 
  apiKey: process.env.GEMINI_API_KEY || "" 
});

export interface TripPreferences {
  destination: string;
  startDate: string;
  duration: number;
  budget: string;
  themes: string[];
}

export interface ItineraryResponse {
  days: Array<{
    number: number;
    title: string;
    activities: Array<{
      time: string;
      name: string;
      description: string;
      duration: string;
      cost: string;
    }>;
  }>;
  totalCost: string;
}

export async function generateItinerary(preferences: TripPreferences): Promise<ItineraryResponse> {
  try {
    const prompt = `Create a detailed ${preferences.duration}-day itinerary for ${preferences.destination} with the following preferences:
    - Budget: ${preferences.budget}
    - Themes: ${preferences.themes.join(", ")}
    - Start Date: ${preferences.startDate}
    
    Please provide a structured itinerary with daily activities including:
    - Morning, afternoon, and evening activities for each day
    - Estimated costs in local currency
    - Duration for each activity
    - Brief descriptions
    
    Format the response as JSON with this structure:
    {
      "days": [
        {
          "number": 1,
          "title": "Day theme/title",
          "activities": [
            {
              "time": "Morning/Afternoon/Evening",
              "name": "Activity name",
              "description": "Brief description",
              "duration": "X hours",
              "cost": "Currency amount"
            }
          ]
        }
      ],
      "totalCost": "Total estimated cost"
    }`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            days: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  number: { type: "number" },
                  title: { type: "string" },
                  activities: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        time: { type: "string" },
                        name: { type: "string" },
                        description: { type: "string" },
                        duration: { type: "string" },
                        cost: { type: "string" }
                      },
                      required: ["time", "name", "description", "duration", "cost"]
                    }
                  }
                },
                required: ["number", "title", "activities"]
              }
            },
            totalCost: { type: "string" }
          },
          required: ["days", "totalCost"]
        }
      },
      contents: prompt,
    });

    const rawJson = response.text;
    if (rawJson) {
      return JSON.parse(rawJson);
    } else {
      throw new Error("Empty response from Gemini API");
    }
  } catch (error) {
    console.error("Error generating itinerary:", error);
    throw new Error(`Failed to generate itinerary: ${error}`);
  }
}

export async function adjustItinerary(
  currentItinerary: ItineraryResponse,
  adjustmentRequest: string
): Promise<ItineraryResponse> {
  try {
    const prompt = `Adjust the following itinerary based on this request: "${adjustmentRequest}"
    
    Current itinerary:
    ${JSON.stringify(currentItinerary, null, 2)}
    
    Please modify the itinerary accordingly and return the updated version in the same JSON format.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            days: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  number: { type: "number" },
                  title: { type: "string" },
                  activities: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        time: { type: "string" },
                        name: { type: "string" },
                        description: { type: "string" },
                        duration: { type: "string" },
                        cost: { type: "string" }
                      },
                      required: ["time", "name", "description", "duration", "cost"]
                    }
                  }
                },
                required: ["number", "title", "activities"]
              }
            },
            totalCost: { type: "string" }
          },
          required: ["days", "totalCost"]
        }
      },
      contents: prompt,
    });

    const rawJson = response.text;
    if (rawJson) {
      return JSON.parse(rawJson);
    } else {
      throw new Error("Empty response from Gemini API");
    }
  } catch (error) {
    console.error("Error adjusting itinerary:", error);
    throw new Error(`Failed to adjust itinerary: ${error}`);
  }
}
