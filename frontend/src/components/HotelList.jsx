import { useState } from 'react';
import HotelCard from './HotelCard';
import { Skeleton } from './Loader';

const PAGE = 24;
const GRID = 'grid gap-4 sm:grid-cols-2 xl:grid-cols-3';

// Hotel cards, a page at a time. The other props go to each card.
export default function HotelList({ hotels, chosenId, ...cardProps }) {
  const [count, setCount] = useState(PAGE);
  return (
    <>
      <div className={GRID}>
        {hotels.slice(0, count).map((h) => <HotelCard key={h.id} hotel={h} chosen={h.id === chosenId} {...cardProps} />)}
      </div>
      {hotels.length > count && (
        <div className="mt-6 text-center">
          <button onClick={() => setCount(count + PAGE)} className="btn-ghost">Show more ({hotels.length - count} left)</button>
        </div>
      )}
    </>
  );
}

export const HotelListSkeleton = () => (
  <div className={GRID}>{[1, 2, 3, 4, 5, 6].map((i) => <Skeleton key={i} className="h-36" />)}</div>
);
