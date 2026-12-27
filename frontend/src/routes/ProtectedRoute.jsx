import { Navigate, Outlet, useLocation } from 'react-router-dom';
import Loader from '../components/Loader';
import { useAuthStore } from '../store/authStore';

// Only logged-in users can see child routes. Others go to /login,
// and we remember where they wanted to go so we can send them back after login.
export default function ProtectedRoute() {
  const { user, loading } = useAuthStore();
  const location = useLocation();

  if (loading) return <Loader full label="Checking your session..." />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  return <Outlet />;
}

// The opposite: logged-in users shouldn't see login/signup pages.
export function GuestRoute() {
  const { user, loading } = useAuthStore();
  const location = useLocation();
  if (loading) return <Loader full />;
  return user ? <Navigate to={location.state?.from || '/dashboard'} replace /> : <Outlet />;
}
