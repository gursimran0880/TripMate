import { gemini, GEMINI_MODEL } from '../config/gemini.js';
import { AppError } from '../utils/AppError.js';
import { FALLBACK_MODELS, withModelFallback } from './geminiRetry.js';
import { TRAVEL_GUIDE_PROMPT } from './prompts.js';

function ensureClient() {
  if (!gemini) throw new AppError('GEMINI_API_KEY is not configured on the server', 503);
}

function generate(contents, config, options) {
  return withModelFallback([GEMINI_MODEL, ...FALLBACK_MODELS], (model, abortSignal) =>
    gemini.models.generateContent({ model, contents, config: { ...config, abortSignal } }),
    options,
  );
}

/**
 * Chat with the travel assistant.
 * @param {Array<{role:'user'|'assistant', content:string}>} history previous messages
 * @param {string} message the new user message
 */
export async function chatWithGemini(history, message) {
  ensureClient();

  // Gemini uses the roles "user" and "model" (we store "assistant" in the DB).
  const contents = [
    ...history.map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] })),
    { role: 'user', parts: [{ text: message }] },
  ];

  const response = await generate(contents, { systemInstruction: TRAVEL_GUIDE_PROMPT, temperature: 0.7 });
  return response.text;
}

/**
 * Ask Gemini for JSON output and parse it.
 * responseMimeType forces the model to reply with valid JSON only.
 */
export async function generateJson(prompt, options) {
  ensureClient();
  const response = await generate(prompt, {
    systemInstruction: TRAVEL_GUIDE_PROMPT,
    responseMimeType: 'application/json',
    temperature: 0.6,
  }, options);
  try {
    return JSON.parse(response.text);
  } catch {
    throw new AppError('AI returned an unreadable response, please try again', 502);
  }
}
