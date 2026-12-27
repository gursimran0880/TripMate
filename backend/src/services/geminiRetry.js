import { AppError } from '../utils/AppError.js';

// Tried in order after the main model (GEMINI_MODEL) when it is busy.
export const FALLBACK_MODELS = ['gemini-3.6-flash', 'gemini-3.5-flash-lite'];

const RETRY_DELAY_MS = 1500;
const DEADLINE_MS = 50_000; // the frontend gives up after 60 seconds
const BUSY = [500, 502, 503, 504]; // often clears in a moment, so the same model gets a second try
const UNAVAILABLE = [404, 429]; // this model can't be used now, so go straight to the next one

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Run a Gemini request, retrying once and then moving to the next model when Gemini is overloaded.
 * @param {string[]} models model names, best first
 * @param {(model: string, signal: AbortSignal) => Promise<any>} request
 */
export async function withModelFallback(models, request, { delayMs = RETRY_DELAY_MS, deadlineMs = DEADLINE_MS } = {}) {
  const signal = AbortSignal.timeout(deadlineMs);
  let lastError;

  for (const model of new Set(models)) {
    for (let attempt = 1; attempt <= 2 && !signal.aborted; attempt++) {
      try {
        return await request(model, signal);
      } catch (err) {
        if (signal.aborted) break;
        if (!BUSY.includes(err.status) && !UNAVAILABLE.includes(err.status)) throw err;
        lastError = err;
        console.warn(`⚠️  Gemini model ${model} failed with ${err.status} (attempt ${attempt})`);
        if (UNAVAILABLE.includes(err.status)) break;
        if (attempt === 1) await wait(delayMs);
      }
    }
  }

  if (signal.aborted) throw new AppError('The AI took too long to answer. Please try again.', 504);
  if (lastError.status === 429) throw new AppError('The AI usage limit has been reached. Please try again later.', 429);
  throw new AppError('The AI is very busy right now. Please try again in a minute.', 503);
}
