import { useEffect } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

const TITLES = {
  login: 'Log in',
  signup: 'Sign up',
  'forgot-password': 'Forgot password',
  'reset-password': 'New password',
  dashboard: 'Dashboard',
  planner: 'AI Planner',
  itineraries: 'Itinerary',
  chat: 'AI Assistant',
  map: 'Map Explorer',
  hotels: 'Hotels',
  weather: 'Weather',
  trips: 'Trips',
  photos: 'Photo Diary',
  tools: 'Travel Tools',
  profile: 'Profile',
};

// Names the browser tab after the open page, and starts each newly opened page at the top.
export function usePageTitle() {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();

  useEffect(() => {
    const page = pathname.split('/')[1];
    const title = page ? TITLES[page] || 'Page not found' : null;
    document.title = title ? `${title} · TripMate` : 'TripMate';
    if (navigationType !== 'POP') window.scrollTo(0, 0); // Back keeps the old position
  }, [pathname, navigationType]);
}
