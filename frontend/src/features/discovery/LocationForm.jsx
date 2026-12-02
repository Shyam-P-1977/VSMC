import { useEffect, useState } from 'react';
import { ArrowRight, LocateFixed } from 'lucide-react';
import { useAuth } from '../../app/context/AuthContext';
import { centerApi } from '../../api';
import { Button, Select } from '../../shared/ui';
import { coordinates, currentPosition } from './coordinates';

export function LocationForm({ onSaved, submitLabel, initialLocation }) {
  const { userLocation, updateLocation } = useAuth();
  const start = initialLocation || userLocation;
  const [cities, setCities] = useState([]);
  const [city, setCity] = useState(start.city || 'Pune');
  const [area, setArea] = useState(start.area || '');
  const [source, setSource] = useState({ city: '', areas: [] });
  const [point, setPoint] = useState(coordinates(start));
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    let active = true;
    centerApi.getCities().then(r => { if (active) setCities(r.cities || []); }).catch(() => { if (active) setError('Could not load cities.'); });
    return () => { active = false; };
  }, [retry]);
  useEffect(() => {
    let active = true;
    centerApi.getAreas(city).then(r => { if (active) setSource({ city, areas: r.areas || [] }); }).catch(() => { if (active) setError('Could not load areas.'); });
    return () => { active = false; };
  }, [city, retry]);
  const choices = source.city === city ? source.areas : [];
  const chosen = choices.find(a => a.name === area) || choices[0];
  const exact = point || coordinates(chosen);
  async function locate() {
    setBusy('gps'); setError('');
    try {
      const gps = await currentPosition();
      const { nearest } = await centerApi.getNearestLocation(gps.lat, gps.lng);
      if (!nearest?.city || !nearest.area) throw new Error('Choose a service area manually.');
      setCity(nearest.city); setArea(nearest.area); setPoint(gps);
    } catch (e) { setError(e.response?.data?.error || e.message); }
    finally { setBusy(''); }
  }
  async function save(event) {
    event.preventDefault();
    if (!chosen || !exact) return;
    setBusy('save'); setError('');
    try {
      await updateLocation({ city, area: chosen.name, state: 'Maharashtra', latitude: exact.lat, longitude: exact.lng });
      onSaved();
    } catch (e) { setError(e.response?.data?.error || 'Could not save the service location. Try again.'); }
    finally { setBusy(''); }
  }
  return <form onSubmit={save} className="grid gap-4" data-testid="location-form">
    <Button variant="teal" icon={LocateFixed} onClick={locate} disabled={Boolean(busy)} isLoading={busy === 'gps'}>Use My Current Location (GPS)</Button>
    <div className="grid gap-3 sm:grid-cols-2">
      <Select label="Select City" value={city} disabled={Boolean(busy)} onChange={e => { setCity(e.target.value); setArea(''); setPoint(null); }} options={cities.map(v => ({ value:v, label:v }))} />
      <Select label="Select Area / Locality" value={chosen?.name || ''} disabled={Boolean(busy) || !choices.length} onChange={e => { setArea(e.target.value); setPoint(null); }} options={choices.map(v => ({ value:v.name, label:v.name }))} />
    </div>
    {exact && <p className="rounded-control bg-surface-muted p-3 text-sm text-muted">{point ? 'Selected coordinates' : 'Service area center'} · <span className="font-mono">{exact.lat.toFixed(5)}, {exact.lng.toFixed(5)}</span></p>}
    {error && <div role="alert" className="text-sm text-danger">{error} <Button variant="ghost" size="sm" onClick={() => { setError(''); setRetry(i => i+1); }}>Reload areas</Button></div>}
    <Button type="submit" icon={ArrowRight} disabled={Boolean(busy) || !chosen || !exact} isLoading={busy === 'save'}>{submitLabel}</Button>
  </form>;
}
