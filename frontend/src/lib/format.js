// Small formatting helpers used across the app.

export const formatMoney = (amount, currency = 'USD') =>
  new Intl.NumberFormat(undefined, { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount || 0);

export const formatDate = (date, opts = { month: 'short', day: 'numeric', year: 'numeric' }) =>
  new Date(date).toLocaleDateString(undefined, opts);

export const daysUntil = (date) => Math.ceil((new Date(date) - new Date()) / 86_400_000);

export const formatDuration = (minutes) =>
  minutes >= 60 ? `${Math.floor(minutes / 60)}h ${minutes % 60}m` : `${minutes} min`;

export const uid = () => crypto.randomUUID();
