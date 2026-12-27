import { Cloud, CloudDrizzle, CloudFog, CloudLightning, CloudRain, HelpCircle, Moon, Snowflake, Sun } from 'lucide-react';

const ICONS = { Clear: Sun, Clouds: Cloud, Drizzle: CloudDrizzle, Rain: CloudRain, Snow: Snowflake, Thunderstorm: CloudLightning, Unknown: HelpCircle };

// Soft background tint and icon colour per condition, so days can be compared at a glance.
const THEMES = {
  Clear: { card: 'border-amber-200 bg-amber-50', icon: 'text-amber-600' },
  Clouds: { card: 'border-line bg-mist', icon: 'text-muted' },
  Rain: { card: 'border-sky-200 bg-sky-50', icon: 'text-sky-700' },
  Drizzle: { card: 'border-sky-200 bg-sky-50', icon: 'text-sky-700' },
  Thunderstorm: { card: 'border-slate-300 bg-slate-100', icon: 'text-slate-700' },
  Snow: { card: 'border-cyan-200 bg-cyan-50', icon: 'text-cyan-700' },
};
const MIST = { card: 'border-line bg-mist', icon: 'text-muted' }; // mist, haze, fog, no data...
export const themeFor = (condition) => THEMES[condition] || MIST;

export default function WeatherIcon({ condition, night = false, className = 'h-9 w-9' }) {
  const Icon = night && condition === 'Clear' ? Moon : ICONS[condition] || CloudFog;
  return <Icon aria-hidden="true" strokeWidth={1.75} className={`${className} ${themeFor(condition).icon}`} />;
}
