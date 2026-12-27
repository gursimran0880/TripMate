import { AppError } from '../utils/AppError.js';

// Used in order after the main model (GEMINI_MODEL). The last one is the fastest.
export const FALLBACK_MODELS = ['gemini-3.6-flash', 'gemini-3.5-flash-lite'];

const HEAD_START_MS = 10_000;
const DEADLINE_MS = 55_000; // the frontend gives up after 60 seconds, or 75 for an itinerary, which first loads map data
const BUSY = [500, 502, 503, 504]; // often works a moment later, so these get a second try
const TRY_NEXT = [404, 429, ...BUSY]; // over its limit or unavailable

/**
 * Run a Gemini request, bringing in the next model when the current one fails or is slow.
 * An overloaded model can take 30 seconds to say so, so a slow model keeps running while the
 * next one starts, and the first answer wins.
 * @param {string[]} models model names, best first
 * @param {(model: string, signal: AbortSignal) => Promise<any>} request
 */
export function withModelFallback(models, request, { headStartMs = HEAD_START_MS, deadlineMs = DEADLINE_MS } = {}) {
  const queue = [...new Set(models)];
  const retried = new Set();
  const controller = new AbortController(); // cancels the slower models once there is an answer

  return new Promise((resolve, reject) => {
    let running = 0;
    let headStart;
    const errors = [];

    const finish = (settle, value) => {
      clearTimeout(headStart);
      clearTimeout(deadline);
      settle(value);
      controller.abort();
    };
    const deadline = setTimeout(
      () => finish(reject, new AppError('The AI took too long to answer. Please try again.', 504)),
      deadlineMs,
    );

    const startNext = async () => {
      clearTimeout(headStart);
      const model = queue.shift();
      if (!model) return;
      if (queue.length) headStart = setTimeout(startNext, headStartMs);
      running++;
      try {
        const response = await request(model, controller.signal);
        if (!controller.signal.aborted) finish(resolve, response);
      } catch (err) {
        if (controller.signal.aborted) return;
        if (!TRY_NEXT.includes(err.status)) return finish(reject, err);
        console.warn(`⚠️  Gemini model ${model} failed with ${err.status}`);
        errors.push(err);
        running--;
        if (BUSY.includes(err.status) && !retried.has(model)) {
          retried.add(model);
          queue.push(model);
        }
        if (queue.length) startNext();
        else if (!running) finish(reject, allFailed(errors));
      }
    };
    startNext();
  });
}

function allFailed(errors) {
  return errors.every((e) => e.status === 429)
    ? new AppError('The AI usage limit has been reached. Please try again later.', 429)
    : new AppError('The AI is very busy right now. Please try again in a minute.', 503);
}
