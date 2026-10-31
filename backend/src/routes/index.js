import { Router } from 'express';
import * as ai from '../controllers/aiController.js';
import * as auth from '../controllers/authController.js';
import * as chat from '../controllers/chatController.js';
import { crudController } from '../controllers/crudController.js';
import * as currency from '../controllers/currencyController.js';
import * as hotel from '../controllers/hotelController.js';
import * as itinerary from '../controllers/itineraryController.js';
import * as map from '../controllers/mapController.js';
import * as weather from '../controllers/weatherController.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { schemas as s } from './schemas.js';

const router = Router();
const trips = crudController('trips', { orderBy: 'start_date', ascending: true });
const places = crudController('saved_places');

// ---------- Auth / profile ----------
router.get('/auth/me', requireAuth, auth.getMe);
router.put('/auth/profile', requireAuth, validate({ body: s.profile }), auth.updateProfile);

// ---------- AI chatbot ----------
router.post('/chat', requireAuth, validate({ body: s.chat }), chat.sendMessage);
router.get('/chat/conversations', requireAuth, chat.listConversations);
router.get('/chat/:conversationId', requireAuth, chat.getConversation);
router.delete('/chat/:conversationId', requireAuth, chat.deleteConversation);

// ---------- Itineraries ----------
router.post('/itineraries/generate', requireAuth, validate({ body: s.itineraryInput }), itinerary.generateItinerary);
router.post('/itineraries', requireAuth, validate({ body: s.itinerarySave }), itinerary.saveItinerary);
router.get('/itineraries', requireAuth, itinerary.listItineraries);
router.get('/itineraries/:id', requireAuth, validate({ params: s.idParam }), itinerary.getItinerary);
router.delete('/itineraries/:id', requireAuth, validate({ params: s.idParam }), itinerary.deleteItinerary);

// ---------- Weather, maps, hotels (public, rate limited in server.js) ----------
router.get('/weather', validate({ query: s.weather }), weather.weather);
router.get('/map/geocode', validate({ query: s.geocode }), map.search);
router.get('/map/places', validate({ query: s.places }), map.places);
router.get('/map/directions', validate({ query: s.directions }), map.route);
router.get('/hotels', validate({ query: s.hotels }), hotel.hotels);

// ---------- Extras ----------
router.get('/ai/tips', requireAuth, validate({ query: s.tips }), ai.travelTips);
router.get('/ai/recommendations', requireAuth, ai.recommendations);
router.get('/currency/convert', validate({ query: s.currency }), currency.convert);

// ---------- Trips (CRUD) ----------
router.get('/trips', requireAuth, validate({ query: s.tripQuery }), trips.list);
router.post('/trips', requireAuth, validate({ body: s.trip }), trips.create);
router.patch('/trips/:id', requireAuth, validate({ params: s.idParam, body: s.tripUpdate }), trips.update);
router.delete('/trips/:id', requireAuth, validate({ params: s.idParam }), trips.remove);

// ---------- Saved places / bookmarks (CRUD) ----------
router.get('/places', requireAuth, validate({ query: s.placeQuery }), places.list);
router.post('/places', requireAuth, validate({ body: s.place }), places.create);
router.patch('/places/:id', requireAuth, validate({ params: s.idParam, body: s.placeUpdate }), places.update);
router.delete('/places/:id', requireAuth, validate({ params: s.idParam }), places.remove);

export default router;
