import { z } from 'zod';

// All request validation rules in one file (zod schemas).
// z.coerce.number() converts query-string values like "12.5" into numbers.

const lng = z.coerce.number().min(-180).max(180);
const lat = z.coerce.number().min(-90).max(90);
const currency = z.string().length(3).toUpperCase();
export const travelStyles = ['Adventure', 'Luxury', 'Backpacking', 'Family', 'Solo'];
const tripStatus = z.enum(['upcoming', 'ongoing', 'completed', 'cancelled']);
const placeCategory = z.enum(['destination', 'hotels', 'restaurants', 'attractions']);

export const schemas = {
  idParam: z.object({ id: z.uuid() }),

  profile: z.object({
    full_name: z.string().trim().min(1, 'Enter your name').max(100).optional(),
    avatar_url: z.url().optional().or(z.literal('')),
    home_currency: currency.optional(),
    travel_style: z.enum(travelStyles).optional(),
  }),

  chat: z.object({
    message: z.string().trim().min(1, 'Message cannot be empty').max(2000),
    conversationId: z.uuid().nullish(), // null or missing starts a new conversation
  }),

  itineraryInput: z.object({
    origin: z.string().trim().min(2).max(100),
    startDate: z.iso.date(),
    destination: z.string().trim().min(2).max(100),
    days: z.coerce.number().int().min(1).max(14),
    budget: z.coerce.number().positive(),
    currency: currency.default('INR'),
    travelStyle: z.enum(travelStyles),
    travelers: z.coerce.number().int().min(1).max(20).default(1),
    interests: z.string().max(300).optional(),
    // One entry per trip day, loaded by the browser
    weather: z
      .array(
        z.object({
          kind: z.enum(['forecast', 'typical', 'recorded']),
          description: z.string().max(60),
          min: z.number().nullable(),
          max: z.number().nullable(),
          rainChance: z.number().nullable(),
          rainMm: z.number().nullable(),
        }),
      )
      .max(14)
      .optional(),
  }),

  weather: z
    .object({ city: z.string().trim().min(1).optional(), lat: lat.optional(), lon: lng.optional() })
    .refine((q) => q.city || (q.lat != null && q.lon != null), 'Provide either city or lat & lon'),

  geocode: z.object({ q: z.string().trim().min(2).max(200), kind: z.enum(['destination']).optional() }),

  places: z.object({
    lng,
    lat,
    category: z.enum(['hotels', 'restaurants', 'attractions', 'fuel']),
  }),
  priceLevels: z.object({
    category: z.enum(['hotels', 'restaurants']),
    places: z.array(z.object({ id: z.string().max(300), name: z.string().max(200), address: z.string().max(300) })).min(1).max(100),
  }),

  directions: z.object({
    fromLng: lng,
    fromLat: lat,
    toLng: lng,
    toLat: lat,
    profile: z.enum(['driving', 'driving-traffic', 'walking', 'cycling']).default('driving'),
  }),

  hotels: z
    .object({
      destination: z.string().trim().min(2).optional(),
      lat: lat.optional(),
      lng: lng.optional(),
    })
    .refine((q) => q.destination || (q.lat != null && q.lng != null), 'Provide destination or lat & lng'),

  tips: z.object({ destination: z.string().trim().min(2) }),

  currency: z.object({ from: currency, to: currency, amount: z.coerce.number().nonnegative().default(1) }),

  trip: z.object({
    destination: z.string().trim().min(2).max(100),
    currency: currency.optional(),
    // The hotel picked for this trip
    stay: z
      .object({ id: z.string().max(200), name: z.string().max(200), address: z.string().max(300), lat, lng })
      .nullable()
      .optional(),
    start_date: z.iso.date(),
    end_date: z.iso.date(),
    itinerary_id: z.uuid().nullable().optional(),
    status: tripStatus.default('upcoming'),
    notes: z.string().max(2000).optional(),
    budget: z.coerce.number().nonnegative().optional(),
    // [{ id, text, done }]
    checklist: z.array(z.object({ id: z.string(), text: z.string(), done: z.boolean() })).optional(),
    // [{ id, title, amount, category }]
    expenses: z.array(z.object({ id: z.string(), title: z.string(), amount: z.number(), category: z.string() })).optional(),
  }),
  tripQuery: z.object({ status: tripStatus.optional() }),

  place: z.object({
    name: z.string().trim().min(1).max(150),
    address: z.string().max(300).optional(),
    category: placeCategory.default('destination'),
    lat: lat.optional(),
    lng: lng.optional(),
    image_url: z.url().optional(),
    notes: z.string().max(500).optional(),
  }),
  // ---------- Photo diary ----------
  photoUploads: z.object({ count: z.number().int().min(1).max(20) }),
  photoCreate: z.object({
    photos: z
      .array(
        z.object({
          id: z.uuid(),
          trip_id: z.uuid().nullable().optional(), // leave out to sort by date
          taken_at: z.iso.datetime({ local: true }).nullable().optional(), // camera's local time, no zone
          width: z.number().int().positive(),
          height: z.number().int().positive(),
        }),
      )
      .min(1)
      .max(20),
  }),
  photoQuery: z.object({ trip_id: z.uuid().optional() }),
  photoUpdate: z.object({ caption: z.string().max(1000) }),
  photoMove: z.object({ ids: z.array(z.uuid()).min(1).max(200), trip_id: z.uuid().nullable() }),
  photoDelete: z.object({ ids: z.array(z.uuid()).min(1).max(200) }),

  placeQuery: z.object({ category: placeCategory.optional() }),
};

// Saving an itinerary = the original form inputs + the AI-generated plan object.
schemas.itinerarySave = schemas.itineraryInput.omit({ origin: true, startDate: true, weather: true }).extend({ plan: z.record(z.string(), z.any()) });

// For PATCH-style updates every field becomes optional. Fields with a default need the plain
// type here: zod fills defaults in even when the field is missing, which would reset saved values.
schemas.tripUpdate = schemas.trip.extend({ status: tripStatus }).partial();
schemas.placeUpdate = schemas.place.extend({ category: placeCategory }).partial();
