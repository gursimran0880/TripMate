import { addDays, today } from './dates.js';

// Weather for a trip's own dates, from Open-Meteo (no key; free for non-commercial use).
// OpenWeather's free tier stops at 5 days, which is too short for planning ahead.
// The browser asks Open-Meteo directly: its free limit is per IP address, and a server on shared
// hosting can find that limit already used up by other people's apps.
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';
const ARCHIVE_URL = 'https://archive-api.open-meteo.com/v1/archive';
const FORECAST_DAYS = 14; // the API allows 16; stay inside it in every time zone
const RECENT_DAYS = 60; // recent past days are still served by the forecast API

function dateRange(start, end, max = 60) {
  const out = [];
  for (let d = start; d <= end && out.length < max; d = addDays(d, 1)) out.push(d);
  return out;
}

// The same calendar day one year earlier (29 Feb becomes 28 Feb).
export function lastYear(date) {
  const [y, m, d] = date.split('-');
  return `${y - 1}-${m}-${m === '02' && d === '29' ? '28' : d}`;
}

async function getJson(url) {
  const res = await fetch(url).catch(() => null);
  if (res?.status === 429) throw new Error("The weather service has reached today's limit. Please try again tomorrow.");
  if (!res?.ok) throw new Error("Couldn't load the weather. Please try again.");
  return res.json();
}

// WMO weather codes -> the condition names the frontend already has themes for.
export function describe(code) {
  if (code == null) return { condition: 'Unknown', description: 'no data' };
  if (code === 0) return { condition: 'Clear', description: 'clear sky' };
  if (code <= 3) return { condition: 'Clouds', description: ['mostly clear', 'partly cloudy', 'overcast'][code - 1] };
  if (code <= 48) return { condition: 'Mist', description: 'fog' };
  if (code <= 57) return { condition: 'Drizzle', description: 'drizzle' };
  if (code <= 67) return { condition: 'Rain', description: 'rain' };
  if (code <= 77) return { condition: 'Snow', description: 'snow' };
  if (code <= 82) return { condition: 'Rain', description: 'rain showers' };
  if (code <= 86) return { condition: 'Snow', description: 'snow showers' };
  return { condition: 'Thunderstorm', description: 'thunderstorm' };
}

// Decide where each trip day's weather comes from.
export function planDays(start, end, now = today()) {
  return dateRange(start, end).map((date) => {
    if (date > addDays(now, FORECAST_DAYS)) return { date, kind: 'typical', source: 'archive', sourceDate: lastYear(date) };
    if (date >= now) return { date, kind: 'forecast', source: 'forecast', sourceDate: date };
    if (date >= addDays(now, -RECENT_DAYS)) return { date, kind: 'recorded', source: 'forecast', sourceDate: date };
    return { date, kind: 'recorded', source: 'archive', sourceDate: date };
  });
}

async function fetchDaily(source, { lat, lng }, start, end) {
  const daily = ['weather_code', 'temperature_2m_max', 'temperature_2m_min', 'precipitation_sum', 'wind_speed_10m_max'];
  if (source === 'forecast') daily.push('precipitation_probability_max');
  const params = new URLSearchParams({ latitude: lat, longitude: lng, daily: daily.join(','), timezone: 'auto', start_date: start, end_date: end });
  const url = `${source === 'forecast' ? FORECAST_URL : ARCHIVE_URL}?${params}`;
  const { daily: d } = await getJson(url);
  return new Map(d.time.map((time, i) => [time, Object.fromEntries(daily.map((key) => [key, d[key]?.[i]]))]));
}

const round = (n) => (n == null ? null : Math.round(n));

export async function getTripWeather(center, start, end) {
  const plan = planDays(start, end);
  const bySource = {};
  // At most one request per kind of source, covering its first to last day.
  await Promise.all(
    ['forecast', 'typical', 'recorded'].flatMap((kind) =>
      ['forecast', 'archive'].map(async (source) => {
        const dates = plan.filter((p) => p.kind === kind && p.source === source).map((p) => p.sourceDate);
        if (dates.length) bySource[`${kind}:${source}`] = await fetchDaily(source, center, dates[0], dates.at(-1));
      }),
    ),
  );
  return plan.map(({ date, kind, source, sourceDate }) => {
    const d = bySource[`${kind}:${source}`].get(sourceDate) || {};
    return {
      date,
      kind,
      ...describe(d.weather_code),
      min: round(d.temperature_2m_min),
      max: round(d.temperature_2m_max),
      windKmh: round(d.wind_speed_10m_max),
      rainChance: kind === 'forecast' ? round(d.precipitation_probability_max) : null,
      rainMm: d.precipitation_sum ?? null,
    };
  });
}
