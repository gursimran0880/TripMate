import { Lightbulb } from 'lucide-react';
import { useAsync } from '../hooks/useAsync';
import { extrasService } from '../services/extrasService';
import Card from './Card';
import { Skeleton } from './Loader';

function Tips({ destination, auto }) {
  const { data: tips, loading, run } = useAsync(() => extrasService.tips(destination), [destination], { immediate: auto });

  return (
    <Card>
      <h3 className="mb-3 flex items-center gap-2 font-semibold text-ink">
        <Lightbulb className="h-4 w-4 text-amber-600" /> AI tips for {destination}
      </h3>
      {loading ? (
        <div className="space-y-2">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-10" />)}</div>
      ) : tips ? (
        <ul className="space-y-2">
          {tips.map((t, i) => (
            <li key={i} className="rounded-xl bg-mist p-3 text-sm">
              <span className="text-xs font-semibold uppercase tracking-wide text-leaf-700">{t.category}</span>
              <p className="text-body">{t.tip}</p>
            </li>
          ))}
        </ul>
      ) : (
        <button onClick={() => run()} className="btn-ghost w-full">Get tips</button>
      )}
    </Card>
  );
}

// AI-generated quick tips for a destination. They use up AI requests, so they load when someone
// asks for them. `auto` is for pages where the person has already asked.
export default function TravelTips({ destination, auto = false }) {
  return destination ? <Tips key={destination} destination={destination} auto={auto} /> : null;
}
