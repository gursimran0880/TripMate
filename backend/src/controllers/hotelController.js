import { findHotels } from '../services/hotelService.js';

// GET /api/hotels?destination=Goa&maxPrice=100&minRating=4
export async function hotels(req, res) {
  res.json(await findHotels(req.valid.query));
}
