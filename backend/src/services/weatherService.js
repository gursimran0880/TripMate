import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';
import { getJson } from '../utils/http.js';

const BASE = 'https://api.openweathermap.org/data/2.5';

// Build the location part of the query: either a city name or coordinates.
function locationQuery({ city, lat, lon }) {
  if (lat != null && lon != null) return `lat=${lat}&lon=${lon}`;
  return `q=${encodeURIComponent(city)}`;
}

// Turn OpenWeather's raw payload into a small, frontend-friendly object.
function mapCurrent(d) {
  return {
    city: d.name,
    country: d.sys?.country,
    coords: { lat: d.coord.lat, lon: d.coord.lon },
    temp: Math.round(d.main.temp),
    feelsLike: Math.round(d.main.feels_like),
    humidity: d.main.humidity,
    windSpeed: d.wind.speed, // m/s
    condition: d.weather[0].main, // e.g. "Rain", "Clear"
    description: d.weather[0].description,
    icon: `https://openweathermap.org/img/wn/${d.weather[0].icon}@2x.png`,
    rainLastHour: d.rain?.['1h'] ?? 0,
    sunrise: d.sys.sunrise,
    sunset: d.sys.sunset,
  };
}

// The free forecast endpoint returns 40 entries (every 3h for 5 days).
// We group them by date and summarise each day.
function mapForecast(d) {
  const byDay = {};
  for (const item of d.list) {
    const date = item.dt_txt.slice(0, 10);
    (byDay[date] ||= []).push(item);
  }
  return Object.entries(byDay)
    .slice(0, 5)
    .map(([date, items]) => {
      const midday = items.find((i) => i.dt_txt.includes('12:00')) || items[Math.floor(items.length / 2)];
      return {
        date,
        min: Math.round(Math.min(...items.map((i) => i.main.temp_min))),
        max: Math.round(Math.max(...items.map((i) => i.main.temp_max))),
        humidity: Math.round(items.reduce((s, i) => s + i.main.humidity, 0) / items.length),
        windSpeed: +(items.reduce((s, i) => s + i.wind.speed, 0) / items.length).toFixed(1),
        // "pop" = probability of precipitation (0..1). Take the highest of the day.
        rainChance: Math.round(Math.max(...items.map((i) => i.pop ?? 0)) * 100),
        condition: midday.weather[0].main,
        description: midday.weather[0].description,
        icon: `https://openweathermap.org/img/wn/${midday.weather[0].icon.replace('n', 'd')}@2x.png`,
      };
    });
}

export async function getWeather(location) {
  if (!env.openWeatherKey) throw new AppError('OPENWEATHER_API_KEY is not configured on the server', 503);
  const q = `${locationQuery(location)}&units=metric&appid=${env.openWeatherKey}`;

  // Fetch current weather and forecast in parallel to save time.
  const [current, forecast] = await Promise.all([
    getJson(`${BASE}/weather?${q}`, 'OpenWeather'),
    getJson(`${BASE}/forecast?${q}`, 'OpenWeather'),
  ]);
  return { current: mapCurrent(current), forecast: mapForecast(forecast) };
}
