// Central place to read environment variables.
// Every other file imports from here instead of touching process.env directly,
// so a missing key is easy to spot in one place.

export const env = {
  port: Number(process.env.PORT) || 5000,
  // Number of proxies in front of the server. Vercel always has one, whatever a copied .env says.
  trustProxy: process.env.VERCEL ? 1 : Number(process.env.TRUST_PROXY) || 0,
  clientUrls: (process.env.CLIENT_URL || 'http://localhost:5173').split(',').map((s) => s.trim()),
  geminiKey: process.env.GEMINI_API_KEY,
  geminiModel: process.env.GEMINI_MODEL || 'gemini-3.8-flash',
  supabaseUrl: process.env.SUPABASE_URL,
  supabaseServiceKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
  openWeatherKey: process.env.OPENWEATHER_API_KEY,
  mapboxToken: process.env.MAPBOX_TOKEN,
};

// Warn (don't crash) so beginners can still boot the server and try endpoints
// that don't need every key. Features without a key fall back to sample data.
const optional = {
  GEMINI_API_KEY: env.geminiKey,
  SUPABASE_URL: env.supabaseUrl,
  SUPABASE_SERVICE_ROLE_KEY: env.supabaseServiceKey,
  OPENWEATHER_API_KEY: env.openWeatherKey,
  MAPBOX_TOKEN: env.mapboxToken,
};
for (const [name, value] of Object.entries(optional)) {
  if (!value) console.warn(`⚠️  ${name} is not set. Related features will use sample data or fail.`);
}
