import { lazy, Suspense, useEffect } from 'react';
import { Route, Routes } from 'react-router-dom';
import ErrorBoundary from './components/ErrorBoundary';
import Loader from './components/Loader';
import { usePageTitle } from './hooks/usePageTitle';
import AppLayout from './layouts/AppLayout';
import ProtectedRoute, { GuestRoute } from './routes/ProtectedRoute';
import { useAuthStore } from './store/authStore';

// Pages are lazy-loaded: each page's code downloads only when visited (smaller first load).
const Home = lazy(() => import('./pages/Home'));
const Login = lazy(() => import('./pages/Login'));
const Signup = lazy(() => import('./pages/Signup'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/ResetPassword'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Planner = lazy(() => import('./pages/Planner'));
const ItineraryView = lazy(() => import('./pages/ItineraryView'));
const Chatbot = lazy(() => import('./pages/Chatbot'));
const MapExplorer = lazy(() => import('./pages/MapExplorer'));
const Hotels = lazy(() => import('./pages/Hotels'));
const Weather = lazy(() => import('./pages/Weather'));
const SavedTrips = lazy(() => import('./pages/SavedTrips'));
const TripDetail = lazy(() => import('./pages/TripDetail'));
const PhotoDiary = lazy(() => import('./pages/PhotoDiary'));
const TravelTools = lazy(() => import('./pages/TravelTools'));
const Profile = lazy(() => import('./pages/Profile'));
const NotFound = lazy(() => import('./pages/NotFound'));

export default function App() {
  const init = useAuthStore((s) => s.init);
  usePageTitle();

  // Restore the Supabase session once when the app starts
  useEffect(() => {
    init();
  }, [init]);

  return (
    <ErrorBoundary>
    <Suspense fallback={<Loader full />}>
      <Routes>
        <Route path="/" element={<Home />} />

        <Route element={<GuestRoute />}>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
        </Route>
        <Route path="/reset-password" element={<ResetPassword />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/planner" element={<Planner />} />
            <Route path="/itineraries/:id" element={<ItineraryView />} />
            <Route path="/chat" element={<Chatbot />} />
            <Route path="/map" element={<MapExplorer />} />
            <Route path="/hotels" element={<Hotels />} />
            <Route path="/weather" element={<Weather />} />
            <Route path="/trips" element={<SavedTrips />} />
            <Route path="/trips/:id" element={<TripDetail />} />
            <Route path="/photos" element={<PhotoDiary />} />
            <Route path="/tools" element={<TravelTools />} />
            <Route path="/profile" element={<Profile />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
    </ErrorBoundary>
  );
}
