import { env } from '../config/env.js';
import { SAMPLE_ITINERARY } from '../data/sampleData.js';
import { generateJson } from '../services/geminiService.js';
import { checkHotels, planContext } from '../services/planContext.js';
import { cleanPlan } from '../services/planParts.js';
import { itineraryPrompt } from '../services/prompts.js';
import { AppError } from '../utils/AppError.js';
import { db, unwrap } from './db.js';

// POST /api/itineraries/generate -> AI plan (not saved yet, so users can preview first)
export async function generateItinerary(req, res) {
  const input = req.valid.body;
  const { origin, startDate, budget, destination } = input;
  if (!env.geminiKey) return res.json({ plan: { ...SAMPLE_ITINERARY, origin, startDate }, demo: true });
  const context = await planContext(input);
  const answer = await generateJson(itineraryPrompt(input, context));
  if (!Array.isArray(answer?.days)) throw new AppError('AI returned an unreadable response, please try again', 502);
  const plan = cleanPlan(answer);
  plan.hotels = await checkHotels(plan.hotels, context.center, destination);
  // Kept inside the plan, so a saved itinerary can still show its route and weather
  res.json({ plan: { ...plan, origin, startDate, budget } });
}

// POST /api/itineraries -> save a generated plan
export async function saveItinerary(req, res) {
  const { destination, days, budget, currency, travelStyle, travelers, plan } = req.valid.body;
  const itinerary = unwrap(
    await db()
      .from('itineraries')
      .insert({
        user_id: req.user.id,
        destination,
        days,
        budget,
        currency,
        travel_style: travelStyle,
        travelers,
        title: plan.title || `${days} days in ${destination}`,
        plan,
      })
      .select()
      .single(),
  );
  res.status(201).json({ itinerary });
}

// GET /api/itineraries
export async function listItineraries(req, res) {
  const itineraries = unwrap(
    await db()
      .from('itineraries')
      .select('id, title, destination, days, budget, currency, travel_style, created_at')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false }),
  );
  res.json({ itineraries });
}

// GET /api/itineraries/:id
export async function getItinerary(req, res) {
  const itinerary = unwrap(
    await db().from('itineraries').select('*').eq('id', req.params.id).eq('user_id', req.user.id).maybeSingle(),
  );
  if (!itinerary) throw new AppError('Itinerary not found', 404);
  res.json({ itinerary });
}

// DELETE /api/itineraries/:id
export async function deleteItinerary(req, res) {
  unwrap(await db().from('itineraries').delete().eq('id', req.params.id).eq('user_id', req.user.id));
  res.status(204).end();
}
