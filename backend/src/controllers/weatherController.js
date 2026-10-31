import { getWeather } from '../services/weatherService.js';

// GET /api/weather?city=Paris   or   /api/weather?lat=48.8&lon=2.3
export async function weather(req, res) {
  res.json(await getWeather(req.valid.query));
}
