import { getJson } from '../utils/http.js';

// open.er-api.com is free and needs no API key. Rates update daily,
// so we cache them in memory for an hour to stay well within limits.
const cache = new Map();
const ONE_HOUR = 60 * 60 * 1000;

export async function convertCurrency({ from, to, amount }) {
  let entry = cache.get(from);
  if (!entry || Date.now() - entry.at > ONE_HOUR) {
    const data = await getJson(`https://open.er-api.com/v6/latest/${from}`, 'Currency API');
    entry = { at: Date.now(), rates: data.rates };
    cache.set(from, entry);
  }
  const rate = entry.rates[to];
  return { from, to, amount, rate, result: +(amount * rate).toFixed(2) };
}
