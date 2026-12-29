import { env } from '../config/env.js';
import { generateJson } from '../services/geminiService.js';
import { recommendationsPrompt, tipsPrompt } from '../services/prompts.js';
import { withHomeCurrency } from './authController.js';
import { AppError } from '../utils/AppError.js';
import { createCache } from '../utils/cache.js';
import { db, unwrap } from './db.js';

const cachedTips = createCache({ ttlMs: 24 * 60 * 60 * 1000 }); // general tips stay the same, and each new set uses the AI

// GET /api/ai/tips?destination=Tokyo
export async function travelTips(req, res) {
  if (!env.geminiKey) {
    return res.json({
      demo: true,
      tips: [
        { category: 'Money', tip: 'Carry some cash; small shops may not take cards.' },
        { category: 'Safety', tip: 'Keep a digital copy of your passport in your email.' },
        { category: 'Transport', tip: 'Buy a local transit card on day one to save money.' },
      ],
    });
  }
  const { destination } = req.valid.query;
  const tips = await cachedTips(destination.toLowerCase(), async () => {
    const answer = await generateJson(tipsPrompt(destination));
    if (!Array.isArray(answer?.tips)) throw new AppError('AI returned an unreadable response, please try again', 502);
    return answer.tips;
  });
  res.json({ tips });
}

// GET /api/ai/recommendations -> uses the user's saved places + profile as signals
export async function recommendations(req, res) {
  const [places, profile] = await Promise.all([
    db().from('saved_places').select('name').eq('user_id', req.user.id).limit(20),
    db().from('users').select('travel_style, home_currency, created_at, updated_at').eq('id', req.user.id).maybeSingle(),
  ]);
  const favorites = (unwrap(places) || []).map((p) => p.name);
  const { travel_style: style, home_currency: currency = 'INR' } = withHomeCurrency(unwrap(profile)) || {};
  const answer = await generateJson(recommendationsPrompt({ favorites, style, currency, budget: req.query.budget }));
  if (!Array.isArray(answer?.recommendations)) throw new AppError('AI returned an unreadable response, please try again', 502);
  res.json({ recommendations: answer.recommendations, currency });
}
