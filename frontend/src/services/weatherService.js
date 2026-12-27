import { addDays } from '../lib/dates';
import { getTripWeather } from '../lib/tripWeather';
import { api } from './api';
import { mapService } from './mapService';

// Pass { city } or { lat, lon }. Returns { current, forecast[] }.
export const weatherService = {
  get: async (params) => (await api.get('/weather', { params })).data,
  // One entry per trip day, starting on `startDate`
  forTrip: async (destination, startDate, days) => {
    const [place] = await mapService.search(destination, { destinationsOnly: true });
    if (!place) throw new Error(`Couldn't find "${destination}" on the map`);
    return getTripWeather(place, startDate, addDays(startDate, days - 1));
  },
};
