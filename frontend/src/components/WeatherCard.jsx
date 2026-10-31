import { motion } from 'framer-motion';
import { CloudRain, Droplets, Thermometer, Wind } from 'lucide-react';
import { formatDate } from '../lib/format';

// Background gradient that changes with the weather condition ("dynamic backgrounds").
export const WEATHER_THEMES = {
  Clear: 'from-amber-500/40 via-orange-500/20 to-indigo-900/30',
  Clouds: 'from-slate-400/30 via-slate-600/20 to-indigo-900/30',
  Rain: 'from-sky-600/40 via-blue-800/30 to-indigo-950/40',
  Drizzle: 'from-sky-500/30 via-blue-700/20 to-indigo-950/30',
  Thunderstorm: 'from-violet-800/50 via-slate-800/40 to-black/40',
  Snow: 'from-cyan-100/30 via-sky-300/20 to-indigo-900/30',
  default: 'from-teal-500/30 via-cyan-700/20 to-indigo-900/30', // mist, haze, fog...
};
export const themeFor = (condition) => WEATHER_THEMES[condition] || WEATHER_THEMES.default;

function Stat({ icon: Icon, label, value }) {
  return (
    <div className="rounded-xl bg-black/20 p-3">
      <p className="flex items-center gap-1.5 text-xs text-slate-300">
        <Icon className="h-3.5 w-3.5" /> {label}
      </p>
      <p className="mt-1 font-semibold text-white">{value}</p>
    </div>
  );
}

// Big card with current conditions. `compact` = smaller version for the dashboard.
export default function WeatherCard({ weather, compact = false }) {
  const { current, forecast } = weather;
  const rainChance = forecast?.[0]?.rainChance ?? 0;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`glass relative overflow-hidden rounded-2xl bg-gradient-to-br p-5 ${themeFor(current.condition)}`}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-slate-200">
            {current.city}, {current.country}
          </p>
          <p className={`font-display font-bold text-white ${compact ? 'text-4xl' : 'text-6xl'}`}>{current.temp}°C</p>
          <p className="capitalize text-slate-200">{current.description}</p>
        </div>
        <img src={current.icon} alt={current.condition} className={compact ? 'h-16 w-16' : 'h-24 w-24'} />
      </div>

      {!compact && (
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat icon={Thermometer} label="Feels like" value={`${current.feelsLike}°C`} />
          <Stat icon={Droplets} label="Humidity" value={`${current.humidity}%`} />
          <Stat icon={Wind} label="Wind" value={`${(current.windSpeed * 3.6).toFixed(0)} km/h`} />
          <Stat icon={CloudRain} label="Rain chance" value={`${rainChance}%`} />
        </div>
      )}
      {compact && (
        <p className="mt-3 flex gap-4 text-xs text-slate-200">
          <span>💧 {current.humidity}%</span>
          <span>💨 {(current.windSpeed * 3.6).toFixed(0)} km/h</span>
          <span>🌧 {rainChance}%</span>
        </p>
      )}
    </motion.div>
  );
}

// One day of the 5-day forecast.
export function ForecastCard({ day, index = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06 }}
      className={`glass flex flex-col items-center rounded-2xl bg-gradient-to-b p-4 text-center ${themeFor(day.condition)}`}
    >
      <p className="text-sm font-medium text-white">{index === 0 ? 'Today' : formatDate(day.date, { weekday: 'short' })}</p>
      <p className="text-xs text-slate-300">{formatDate(day.date, { month: 'short', day: 'numeric' })}</p>
      <img src={day.icon} alt={day.condition} className="h-14 w-14" />
      <p className="text-sm text-white">
        <span className="font-semibold">{day.max}°</span> <span className="text-slate-400">/ {day.min}°</span>
      </p>
      <p className="mt-1 text-xs capitalize text-slate-300">{day.description}</p>
      <p className="mt-2 text-xs text-sky-300">🌧 {day.rainChance}%</p>
    </motion.div>
  );
}
