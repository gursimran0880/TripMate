import { useAsync } from '../../hooks/useAsync';
import { formatDate } from '../../lib/format';
import { tripService } from '../../services/tripService';
import { Skeleton } from '../Loader';
import { DayWeather } from '../WeatherCard';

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
        <p className="mb-4 rounded-xl bg-mist px-4 py-3 text-sm text-body">
          Forecasts reach about two weeks ahead. Later days show last year's weather on the same date, as a guide for packing.
        </p>
      )}
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {data.map((d) => (
          <DayWeather
            key={d.date}
            as="li"
            day={d}
            title={formatDate(d.date, { weekday: 'short', month: 'short', day: 'numeric' })}
            rain={d.rainChance != null ? `${d.rainChance}% rain` : d.rainMm != null ? `${d.rainMm} mm rain` : null}
            note={NOTES[d.kind]}
          />
        ))}
      </ul>
      <p className="mt-4 text-xs text-muted">Weather data by <a href="https://open-meteo.com/" target="_blank" rel="noreferrer" className="underline">Open-Meteo.com</a></p>
    </>
  );
}
