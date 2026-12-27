import { Cloud, CloudFog, CloudLightning, CloudRain, HelpCircle, Snowflake, Sun } from 'lucide-react';
import { useAsync } from '../../hooks/useAsync';
import { formatDate } from '../../lib/format';
import { tripService } from '../../services/tripService';
import { Skeleton } from '../Loader';
import { themeFor } from '../WeatherCard';

const ICONS = { Clear: Sun, Clouds: Cloud, Mist: CloudFog, Drizzle: CloudRain, Rain: CloudRain, Snow: Snowflake, Thunderstorm: CloudLightning };
const NOTES = {
  forecast: 'Forecast',
  recorded: 'Recorded',
  typical: 'Same day last year',
};

export default function WeatherTab({ trip }) {
  const { data, loading, reload } = useAsync(() => tripService.weather(trip), [trip.id, trip.destination, trip.start_date, trip.end_date]);

  if (loading) return <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-44" />)}</div>;
  if (!data) return <button onClick={() => reload()} className="btn-ghost">Try loading the weather again</button>;

  return (
    <>
      {data.some((d) => d.kind === 'typical') && (
        <p className="mb-4 rounded-xl bg-white/5 px-4 py-3 text-sm text-slate-300">
          Forecasts reach about two weeks ahead. Later days show last year's weather on the same date, as a guide for packing.
        </p>
      )}
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {data.map((d) => {
          const Icon = ICONS[d.condition] || HelpCircle;
          return (
            <li key={d.date} className={`glass flex flex-col items-center rounded-2xl bg-gradient-to-b p-4 text-center ${themeFor(d.condition)}`}>
              <p className="text-sm font-medium text-white">{formatDate(d.date, { weekday: 'short', month: 'short', day: 'numeric' })}</p>
              <Icon className="my-3 h-9 w-9 text-white" />
              <p className="text-white">{d.max == null ? 'No data' : <><span className="font-semibold">{d.max}°</span> <span className="text-slate-300">/ {d.min}°</span></>}</p>
              <p className="mt-1 text-xs capitalize text-slate-200">{d.description}</p>
              <p className="mt-2 text-xs text-sky-200">
                {d.rainChance != null ? `Rain ${d.rainChance}%` : d.rainMm != null ? `Rain ${d.rainMm} mm` : ''}
              </p>
              <p className="mt-2 text-xs text-slate-300">{NOTES[d.kind]}</p>
            </li>
          );
        })}
      </ul>
      <p className="mt-4 text-xs text-slate-500">Weather data by <a href="https://open-meteo.com/" target="_blank" rel="noreferrer" className="underline">Open-Meteo.com</a></p>
    </>
  );
}
