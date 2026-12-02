import { useLocation, useNavigate } from 'react-router-dom';
import { DashboardLayout } from '../../app/layouts/DashboardLayout';
import { LocationForm } from '../discovery/LocationForm';
import { Card } from '../../shared/ui';
export function LocationSelectPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const from = location.state?.from;
  return <DashboardLayout title="Choose your service location" subtitle="Use your device location or choose a service area in Maharashtra.">
    <Card className="max-w-xl"><LocationForm initialLocation={location.state?.serviceArea} submitLabel="Continue to Service Centers" onSaved={() => navigate(from ? from.pathname + (from.search || '') : '/customer/centers', { replace: true })} /></Card>
  </DashboardLayout>;
}
