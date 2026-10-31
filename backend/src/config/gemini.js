import { GoogleGenAI } from '@google/genai';
import { env } from './env.js';

// One shared Gemini client for the whole app.
export const gemini = env.geminiKey ? new GoogleGenAI({ apiKey: env.geminiKey }) : null;
export const GEMINI_MODEL = env.geminiModel;
