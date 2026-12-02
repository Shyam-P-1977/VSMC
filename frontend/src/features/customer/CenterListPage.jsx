import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../app/context/AuthContext';
import { DashboardLayout } from '../../app/layouts/DashboardLayout';
import { LocationModal } from './LocationModal';
import WorkshopExplorer from '../discovery/WorkshopExplorer';

export function CenterListPage() {
  const { userLocation } = useAuth();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  function book(center) {
    sessionStorage.setItem('vscms_selected_center', JSON.stringify(center));
    navigate('/customer/book?center_id=' + encodeURIComponent(center.id));
  }
  return <DashboardLayout title="Authorized Service Centers Near You" subtitle={[userLocation.area, userLocation.city].filter(Boolean).join(', ')}>
    <WorkshopExplorer key={[userLocation.area,userLocation.latitude,userLocation.longitude].join('/')} savedLocation={userLocation} onChangeArea={() => setEditing(true)} onBook={book} />
    <LocationModal isOpen={editing} onClose={() => setEditing(false)} />
  </DashboardLayout>;
}
