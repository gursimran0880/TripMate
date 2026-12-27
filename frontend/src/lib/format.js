import { parseDay } from './dates';

// Small formatting helpers used across the app.

export const formatMoney = (amount, currency = 'USD') =>
  new Intl.NumberFormat(undefined, { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount || 0);

export const formatDate = (date, opts = { month: 'short', day: 'numeric', year: 'numeric' }) =>
  (/^\d{4}-\d\d-\d\d$/.test(date) ? parseDay(date) : new Date(date)).toLocaleDateString(undefined, opts);

export const formatDuration = (minutes) =>
  minutes >= 60 ? `${Math.floor(minutes / 60)}h ${minutes % 60}m` : `${minutes} min`;

export const uid = () => crypto.randomUUID();
