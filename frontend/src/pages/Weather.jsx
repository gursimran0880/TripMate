import { CloudSun, LocateFixed } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Skeleton } from '../components/Loader';
import PageHeader from '../components/PageHeader';
import PlaceSearch from '../components/PlaceSearch';
import TravelTips from '../components/TravelTips';
import WeatherCard, { ForecastCard, themeFor } from '../components/WeatherCard';
import { useAsync } from '../hooks/useAsync';
import { weatherService } from '../services/weatherService';

export default function Weather() {
  const [query, setQuery] = useState({ city: 'Paris' });
  const { data, loading } = useAsync(() => weatherService.get(query), [query]);

  const useMyLocation = () => {
    navigator.geolocation?.getCurrentPosition(
      (pos) => setQuery({ lat: pos.coords.latitude, lon: pos.coords.longitude }),
      () => toast.error('Location permission denied'),
    );
  };

  return (
    // The whole page tints itself based on the current condition ("dynamic background")
    <div className={`-m-4 rounded-3xl bg-gradient-to-b p-4 transition-colors duration-700 sm:-m-6 sm:p-6 ${data ? themeFor(data.current.condition) : ''}`}>
      <PageHeader icon={CloudSun} title="Weather" subtitle="Real-time conditions and a 5-day forecast from OpenWeather" />

      <div className="mb-6 flex flex-col gap-2 sm:flex-row">
        <div className="flex-1">
          <PlaceSearch placeholder="Search any city..." onSelect={(p) => setQuery({ lat: p.lat, lon: p.lng })} />
        </div>
        <button onClick={useMyLocation} className="btn-ghost"><LocateFixed className="h-4 w-4" /> Use my location</button>
      </div>

      {loading || !data ? (
        <div className="space-y-4">
          <Skeleton className="h-64" />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">{[...Array(5)].map((_, i) => <Skeleton key={i} className="h-44" />)}</div>
        </div>
      ) : (
        <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
          <div className="space-y-6">
            <WeatherCard weather={data} />
            <div>
              <h2 className="mb-3 font-semibold text-white">5-day forecast</h2>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                {data.forecast.map((d, i) => <ForecastCard key={d.date} day={d} index={i} />)}
              </div>
            </div>
          </div>
          <TravelTips destination={data.current.city} />
        </div>
      )}
    </div>
  );
}
