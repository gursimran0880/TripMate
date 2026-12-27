import { useEffect, useState } from 'react';

export const DELHI = { name: 'Delhi, India', lat: 28.6139, lng: 77.209 };

export const samePlace = (a, b) => Boolean(a && b) && a.lat === b.lat && a.lng === b.lng;

let known = null; // the person's location, kept until the page is reloaded

// Resolves with the person's location, or null if it is off, refused or can't be found.
export function findMe() {
  if (known) return Promise.resolve(known);
  if (!navigator.geolocation) return Promise.resolve(null);
  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => resolve((known = { name: 'your location', lat: coords.latitude, lng: coords.longitude })),
      () => resolve(null),
      { timeout: 8000, maximumAge: 10 * 60 * 1000 },
    );
  });
}

/**
 * The place a page starts with: the person's location if they allow it, otherwise Delhi.
 * It is null while the location is being found. If the browser is still asking for permission,
 * the page starts with Delhi and moves once the person says yes.
 */
export function useStartPlace() {
  const [place, setPlace] = useState(known);
  useEffect(() => {
    if (known) return;
    let left = false;
    const set = (next) => !left && setPlace(next);
    navigator.permissions
      ?.query({ name: 'geolocation' })
      .then(({ state }) => state === 'prompt' && !known && set(DELHI))
      .catch(() => {});
    findMe().then((me) => set(me || DELHI));
    return () => {
      left = true;
    };
  }, []);
  return place;
}
