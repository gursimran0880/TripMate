import { Router } from 'express';
import * as ai from '../controllers/aiController.js';
import * as account from '../controllers/authController.js';
import * as chat from '../controllers/chatController.js';
import { crudController } from '../controllers/crudController.js';
import * as currency from '../controllers/currencyController.js';
import * as hotel from '../controllers/hotelController.js';
import * as itinerary from '../controllers/itineraryController.js';
import * as map from '../controllers/mapController.js';
import * as photos from '../controllers/photoController.js';
import * as tripPage from '../controllers/tripController.js';
import * as weather from '../controllers/weatherController.js';
import { requireAuth } from '../middleware/auth.js';
import { userLimiter } from '../middleware/rateLimit.js';
import { validate } from '../middleware/validate.js';
import { schemas as s } from './schemas.js';

const router = Router();
const auth = [requireAuth, userLimiter]; // every route needs a signed-in user, limited per user
const trips = crudController('trips', { orderBy: 'start_date', ascending: true });
const places = crudController('saved_places');

// ---------- Auth / profile ----------
router.get('/auth/me', auth, account.getMe);
router.put('/auth/profile', auth, validate({ body: s.profile }), account.updateProfile);

// ---------- AI chatbot ----------
router.post('/chat', auth, validate({ body: s.chat }), chat.sendMessage);
router.get('/chat/conversations', auth, chat.listConversations);
router.get('/chat/:conversationId', auth, chat.getConversation);
router.delete('/chat/:conversationId', auth, chat.deleteConversation);

// ---------- Itineraries ----------
router.post('/itineraries/generate', auth, validate({ body: s.itineraryInput }), itinerary.generateItinerary);
router.post('/itineraries', auth, validate({ body: s.itinerarySave }), itinerary.saveItinerary);
router.get('/itineraries', auth, itinerary.listItineraries);
router.get('/itineraries/:id', auth, validate({ params: s.idParam }), itinerary.getItinerary);
router.delete('/itineraries/:id', auth, validate({ params: s.idParam }), itinerary.deleteItinerary);

// ---------- Weather, maps, hotels ----------
router.get('/weather', auth, validate({ query: s.weather }), weather.weather);
router.get('/map/geocode', auth, validate({ query: s.geocode }), map.search);
router.get('/map/places', auth, validate({ query: s.places }), map.places);
router.post('/map/price-levels', auth, validate({ body: s.priceLevels }), map.prices);
router.get('/map/directions', auth, validate({ query: s.directions }), map.route);
router.get('/hotels', auth, validate({ query: s.hotels }), hotel.hotels);

// ---------- Extras ----------
router.get('/ai/tips', auth, validate({ query: s.tips }), ai.travelTips);
router.get('/ai/recommendations', auth, ai.recommendations);
router.get('/currency/convert', auth, validate({ query: s.currency }), currency.convert);

// ---------- Trips (CRUD) ----------
router.get('/trips', auth, validate({ query: s.tripQuery }), trips.list);
router.post('/trips', auth, validate({ body: s.trip }), trips.create);
router.get('/trips/:id', auth, validate({ params: s.idParam }), trips.get);
router.patch('/trips/:id', auth, validate({ params: s.idParam, body: s.tripUpdate }), trips.update);
router.delete('/trips/:id', auth, validate({ params: s.idParam }), trips.remove);

// ---------- One trip's map, weather, hotels and similar destinations ----------
router.get('/trips/:id/map', auth, validate({ params: s.idParam }), tripPage.map);
router.get('/trips/:id/center', auth, validate({ params: s.idParam }), tripPage.center);
router.get('/trips/:id/hotels', auth, validate({ params: s.idParam }), tripPage.hotels);
router.get('/trips/:id/similar', auth, validate({ params: s.idParam }), tripPage.similar);

// ---------- Photo diary ----------
router.get('/photos', auth, validate({ query: s.photoQuery }), photos.list);
router.post('/photos/uploads', auth, validate({ body: s.photoUploads }), photos.createUploads);
router.post('/photos', auth, validate({ body: s.photoCreate }), photos.create);
router.post('/photos/auto-sort', auth, photos.autoSort);
router.post('/photos/move', auth, validate({ body: s.photoMove }), photos.move);
router.post('/photos/delete', auth, validate({ body: s.photoDelete }), photos.remove);
router.patch('/photos/:id', auth, validate({ params: s.idParam, body: s.photoUpdate }), photos.update);

// ---------- Saved places / bookmarks (CRUD) ----------
router.get('/places', auth, validate({ query: s.placeQuery }), places.list);
router.post('/places', auth, validate({ body: s.place }), places.create);
router.patch('/places/:id', auth, validate({ params: s.idParam, body: s.placeUpdate }), places.update);
router.delete('/places/:id', auth, validate({ params: s.idParam }), places.remove);

export default router;
