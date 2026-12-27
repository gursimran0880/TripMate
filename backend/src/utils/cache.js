// Small in-memory cache with expiry, used to avoid repeating the same third-party call.
// Mapbox allows only temporary use of its search results, so keep the expiry short.
export function createCache({ ttlMs, max = 500 }) {
  const entries = new Map();
  return async function cached(key, load) {
    const hit = entries.get(key);
    if (hit && Date.now() - hit.at < ttlMs) return hit.value;
    const value = await load();
    entries.delete(key);
    entries.set(key, { at: Date.now(), value });
    if (entries.size > max) entries.delete(entries.keys().next().value);
    return value;
  };
}
