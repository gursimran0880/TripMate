import { AppError } from './AppError.js';

// Small fetch wrapper for third-party APIs (OpenWeather, Mapbox, currency).
// Node 18+ has fetch built in, so no axios needed on the server.
export async function getJson(url, serviceName) {
  const res = await fetch(url);
  if (!res.ok) {
    const body = await res.text();
    throw new AppError(`${serviceName} request failed (${res.status})`, 502, body.slice(0, 300));
  }
  return res.json();
}
