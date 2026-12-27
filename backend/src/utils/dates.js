// Helpers for plain calendar dates ("YYYY-MM-DD"). Everything is done in UTC,
// so the server's time zone never shifts a date.
export const today = () => new Date().toISOString().slice(0, 10);

export function addDays(date, n) {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export function dateRange(start, end, max = 60) {
  const out = [];
  for (let d = start; d <= end && out.length < max; d = addDays(d, 1)) out.push(d);
  return out;
}

// The same calendar day one year earlier (29 Feb becomes 28 Feb).
export function lastYear(date) {
  const [y, m, d] = date.split('-');
  return `${y - 1}-${m}-${m === '02' && d === '29' ? '28' : d}`;
}
