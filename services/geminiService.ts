
import { GoogleGenAI, Type } from "@google/genai";
import { BioMetrics, Hole, WeatherCondition, Coordinates, Club, LaunchMonitorData, ShotLog, Course } from "../types";

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) throw new Error("API Key not found");
  return new GoogleGenAI({ apiKey });
};

export const getCaddieAdvice = async (
  courseName: string,
  courseLocation: string,
  hole: Hole,
  distanceToPin: number,
  bio: BioMetrics,
  weather: WeatherCondition,
  clubDistances: Club[],
  shotHistory: ShotLog[] = [],
  lie: string = "Fairway",
  courseDetails?: Course
): Promise<string> => {
  try {
    const ai = getClient();
    
    // Create a string representation of the user's bag
    const bagString = clubDistances.map(c => `${c.name}: ~${c.distance}m`).join(', ');

    // Format recent shot history
    const historyString = shotHistory.length > 0
      ? shotHistory.slice(-5).map(s => `- Hole ${s.holeNumber}: Hit ${s.club} ${s.distance}m (${s.result})`).join('\n')
      : "No recent shots.";

    const historyContext = courseDetails?.tourHistory ? `COURSE LORE: ${courseDetails.tourHistory}` : "";
    const architectContext = courseDetails?.architect ? `ARCHITECT: ${courseDetails.architect}` : "";

    const prompt = `
      Role: "Zephyr" - The Ultimate Golf Authority.
      Persona: Elite, Concise, Encyclopedic.
      
      KNOWLEDGE BASE ACCESS:
      - USGA/R&A Rules of Golf (Strict compliance)
      - Course History & Architecture (${architectContext})
      - Player Superstitions & Tour Rumors
      - Physics & Biomechanics

      SITUATION:
      - Course: ${courseName} (${historyContext})
      - Hole: ${hole.number} (Par ${hole.par})
      - Hazard: ${hole.description}
      - Pin: ${Math.round(distanceToPin)}m
      - Wind: ${weather.windSpeed}kph ${weather.windDirection}
      - Bio: HR ${bio.heartRate} (Stress: ${bio.stressLevel})
      - Lie: ${lie}

      BAG: ${bagString}
      LAST SHOTS: ${historyString}

      TASK:
      1. Analyze Physics (Wind, Temp, Elev).
      2. Analyze LIE interaction (Rough = Flyer/No Spin, Sand = Clean pick vs Blast).
      3. Determine ideal SHAPE (Draw/Fade/Straight) based on wind/hazards.
      4. Factor in Bio (If HR > 120, force safety).
      5. Output the command.

      OUTPUT FORMAT:
      "[Lie/Wind Note]. Plays [Number]. [Club]. [Shape] - [Instruction]."
      
      MAX 15 WORDS.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction: "You are Zephyr. You know every rule, every blade of grass, and every superstition. You are precise, expensive, and indispensable.",
        temperature: 0.5,
        maxOutputTokens: 60,
      }
    });

    return response.text || "Number is good. Trust it.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Data link unstable. Play the number.";
  }
};

export const searchGolfCourses = async (
  query: string, 
  userLocation?: Coordinates
): Promise<{ text: string; groundingChunks: any[] }> => {
  try {
    const ai = getClient();
    
    // Config with Google Maps Tool
    const config: any = {
      tools: [{ googleMaps: {} }],
    };

    // Add location context if available
    if (userLocation) {
      config.toolConfig = {
        retrievalConfig: {
          latLng: {
            latitude: userLocation.latitude,
            longitude: userLocation.longitude
          }
        }
      };
    }

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: query,
      config: config
    });

    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];

    return { 
      text: response.text || "No results found on the network.", 
      groundingChunks: chunks 
    };

  } catch (error) {
    console.error("Gemini Maps Error:", error);
    return { text: "Satellite link unstable. Unable to search maps at this time.", groundingChunks: [] };
  }
};

export const analyzeSwingData = async (data: LaunchMonitorData, bio: BioMetrics): Promise<string> => {
  try {
    const ai = getClient();
    const prompt = `
      Analyze Shot. 
      Speed: ${data.clubSpeed}mph. Launch: ${data.launchAngle}deg. Spin: ${data.spinRate}rpm.
      Bio: HR ${bio.heartRate}.
      
      Output: 5 word elite coaching tip.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        temperature: 0.5,
        maxOutputTokens: 50,
        systemInstruction: "Elite swing coach. Brutally concise."
      }
    });
    
    return response.text || "Solid contact. Optimize launch.";
  } catch (e) {
    return "Analysis unavailable.";
  }
};
