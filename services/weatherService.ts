
import { WeatherCondition } from "../types";

// WMO Weather interpretation codes (https://open-meteo.com/en/docs)
const getWeatherCondition = (code: number): string => {
  if (code === 0) return "Clear Sky";
  if (code === 1) return "Mainly Clear";
  if (code === 2) return "Partly Cloudy";
  if (code === 3) return "Overcast";
  if (code >= 45 && code <= 48) return "Foggy";
  if (code >= 51 && code <= 55) return "Drizzle";
  if (code >= 61 && code <= 67) return "Rain";
  if (code >= 71 && code <= 77) return "Snow";
  if (code >= 80 && code <= 82) return "Showers";
  if (code >= 95) return "Thunderstorm";
  return "Unknown";
};

const getWindDirection = (degrees: number): string => {
  const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return directions[Math.round(degrees / 45) % 8];
};

export const getLiveWeather = async (lat: number, lon: number): Promise<WeatherCondition | null> => {
  try {
    // UPDATED: temperature_unit=celsius, windspeed_unit=kmh
    const response = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&temperature_unit=celsius&windspeed_unit=kmh`
    );
    
    if (!response.ok) {
        throw new Error(`Weather API Error: ${response.statusText}`);
    }

    const data = await response.json();
    const current = data.current_weather;

    return {
      temp: Math.round(current.temperature),
      windSpeed: Math.round(current.windspeed),
      windDirection: getWindDirection(current.winddirection),
      condition: getWeatherCondition(current.weathercode)
    };
  } catch (error) {
    console.warn("Weather fetch failed", error);
    return null;
  }
};
