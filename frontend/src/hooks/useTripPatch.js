import { useCallback, useRef } from 'react';
import toast from 'react-hot-toast';
import { tripService } from '../services/tripService';

// Shows a trip change right away and saves it after a short pause.
// Changes made during the pause are saved together, so none is lost.
export function useTripPatch(trip, onChange) {
  const timer = useRef();
  const pending = useRef({});

  return useCallback(
    (changes) => {
      onChange({ ...trip, ...changes });
      pending.current = { ...pending.current, ...changes };
      clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        const body = pending.current;
        pending.current = {};
        tripService.update(trip.id, body).catch((e) => toast.error(`Couldn't save: ${e.message}`));
      }, 600);
    },
    [trip, onChange],
  );
}
