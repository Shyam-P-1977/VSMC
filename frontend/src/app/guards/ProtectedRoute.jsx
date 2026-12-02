import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { RouteFeedback, RouteLoading } from './RouteFeedback';

export function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading, isAuthenticated } = useAuth();
  const location = useLocation();
  if (loading) return <RouteLoading message="Verifying session…" />;
  if (!isAuthenticated) return <Navigate to="/login" state={{ from: location }} replace />;
  const role = user?.Role;
  const effectiveRole = role === 'admin' ? 'center' : role;
  const allowed = !allowedRoles || allowedRoles.includes(role) || allowedRoles.includes(effectiveRole);
  return allowed ? children : <RouteFeedback code={403} />;
}
