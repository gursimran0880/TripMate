import { CloudRain, Droplets, Thermometer, Wind } from '../icons';
import { formatDate } from '../lib/format';
import WeatherIcon, { themeFor } from './WeatherIcon';

function Stat({ icon: Icon, label, value }) {
  return (
    <div className="rounded-xl bg-white p-3">
      <p className="flex items-center gap-1.5 text-xs text-muted">
        <Icon className="h-3.5 w-3.5" /> {label}
      </p>
      <p className="mt-1 text-lg font-semibold text-ink">{value}</p>
    </div>
  );
}

// Big card with current conditions. `compact` = smaller version for the dashboard.
export default function WeatherCard({ weather, compact = false }) {
  const { current, forecast } = weather;
  const rainChance = forecast?.[0]?.rainChance ?? 0;
  const wind = `${(current.windSpeed * 3.6).toFixed(0)} km/h`;
  const night = /n@2x/.test(current.icon); // OpenWeather names its night icons 01n, 02n...

  return (
    <div className={`rounded-2xl border p-5 ${themeFor(current.condition).card}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-body">
            {current.city}, {current.country}
          </p>
          <p className={`mt-1 font-display font-semibold tracking-tight text-ink ${compact ? 'text-4xl' : 'text-6xl'}`}>{current.temp}°C</p>
          <p className="mt-1 text-body first-letter:uppercase">{current.description}</p>
        </div>
        <WeatherIcon condition={current.condition} night={night} className={compact ? 'h-12 w-12' : 'h-20 w-20'} />
      </div>

      {!compact && (
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat icon={Thermometer} label="Feels like" value={`${current.feelsLike}°C`} />
          <Stat icon={Droplets} label="Humidity" value={`${current.humidity}%`} />
          <Stat icon={Wind} label="Wind" value={wind} />
          <Stat icon={CloudRain} label="Rain chance" value={`${rainChance}%`} />
        </div>
      )}
      {compact && (
        <p className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm text-body">
          <span className="flex items-center gap-1.5"><Droplets className="h-4 w-4" aria-label="Humidity" /> {current.humidity}%</span>
          <span className="flex items-center gap-1.5"><Wind className="h-4 w-4" aria-label="Wind" /> {wind}</span>
          <span className="flex items-center gap-1.5"><CloudRain className="h-4 w-4" aria-label="Rain chance" /> {rainChance}%</span>
        </p>
      )}
    </div>
  );
}

// One day of weather: the 5-day forecast and each day of a trip.
export function DayWeather({ as: Tag = 'div', title, day, rain, note }) {
  return (
    <Tag className={`flex flex-col items-center rounded-2xl border p-4 text-center ${themeFor(day.condition).card}`}>
      <p className="text-sm font-medium text-body">{title}</p>
      <WeatherIcon condition={day.condition} className="my-3 h-10 w-10" />
      {day.max == null ? (
        <p className="text-ink">No data</p>
      ) : (
        <p className="text-ink"><span className="font-display text-2xl font-semibold">{day.max}°</span> <span className="text-muted">{day.min}°</span></p>
      )}
      <p className="mt-1 text-sm text-body first-letter:uppercase">{day.description}</p>
      {rain && <p className="mt-2 flex items-center gap-1 text-xs font-medium text-body"><Droplets className="h-3.5 w-3.5 text-sky-700" /> {rain}</p>}
      {note && <p className="mt-2 text-xs text-muted">{note}</p>}
    </Tag>
  );
}

export function ForecastCard({ day, index = 0 }) {
  return (
    <DayWeather
      day={day}
      title={index === 0 ? 'Today' : formatDate(day.date, { weekday: 'short', day: 'numeric', month: 'short' })}
      rain={`${day.rainChance}% rain`}
    />
  );
}
