import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { ArrowRight, Clock, LocateFixed, MapPin, Navigation, Search, Star } from 'lucide-react';
import { centerApi } from '../../api';
import { Button, EmptyState, ErrorState, Input, Select, Skeleton } from '../../shared/ui';
import { coordinates, currentPosition, directionsUrl } from './coordinates';

const WorkshopMap = lazy(() => import('./WorkshopMap'));
const distance = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 1 });

export default function WorkshopExplorer({ savedLocation, onChangeArea, onBook }) {
  const [gps, setGps] = useState(null);
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState('');
  const [search, setSearch] = useState('');
  const [radius, setRadius] = useState(25);
  const [requestedId, select] = useState(null);
  const [response, setResponse] = useState({ loading: true, centers: [] });
  const [retry, setRetry] = useState(0);
  const [view, setView] = useState('map');
  const savedLat = savedLocation?.latitude;
  const savedLng = savedLocation?.longitude;
  const savedCity = savedLocation?.city;
  const origin = useMemo(() => gps || coordinates({ latitude: savedLat, longitude: savedLng }), [gps, savedLat, savedLng]);
  const originLabel = gps ? 'Your current location' : 'Saved service location';
  useEffect(() => {
    let active = true;
    setResponse({ loading: true, centers: [] });
    centerApi.getCenters(origin ? { ...origin, radius } : { city: savedCity || undefined }).then(data => {
      if (active) setResponse({ centers: data.centers || [], loading: false });
    }).catch(() => { if (active) setResponse({ centers: [], error: true }); });
    return () => { active = false; };
  }, [origin, radius, savedCity, retry]);

  const visible = useMemo(() => {
    const query = search.trim().toLowerCase();
    return response.centers.filter(c => [c.name, c.address, c.city, c.area].some(v => v?.toLowerCase().includes(query)));
  }, [search, response.centers]);
  const selected = visible.find(c => c.id === requestedId) || visible[0];
  async function locate() {
    setLocating(true); setGeoError('');
    try { setGps(await currentPosition()); }
    catch (error) { setGeoError(error.message); }
    finally { setLocating(false); }
  }
  return <div className="space-y-4" data-testid="workshop-explorer">
    <div className="flex flex-wrap items-end gap-3">
      <Input label="Find a center" icon={Search} type="search" containerClassName="min-w-0 flex-1 basis-52" placeholder="Search name, address or city" value={search} onChange={e => setSearch(e.target.value)} />
      <Select label="Search radius" disabled={!origin} value={radius} onChange={e => setRadius(Number(e.target.value))} options={[5,10,25,50,100].map(n => ({ value: n, label: n + ' km' }))} />
      <Button variant="teal" icon={LocateFixed} isLoading={locating} data-testid="locate-me" onClick={locate}>Use my location</Button>
      {onChangeArea && <Button variant="outline" onClick={onChangeArea}>Change Location</Button>}
    </div>
    {geoError && <p role="alert" className="text-sm text-danger">{geoError}</p>}
    <div className="flex flex-wrap items-center justify-between gap-2">
      <p role="status" className="text-sm text-muted">{response.loading ? 'Finding workshops…' : response.error ? 'Workshop search unavailable' : visible.length + (visible.length === 1 ? ' workshop' : ' workshops') + (origin ? ' · nearest first' : ' across the network')}</p>
      <div className="flex rounded-control border border-edge bg-surface-muted p-0.5">{['map','list'].map(mode => <Button key={mode} size="sm" variant={mode === view ? 'teal' : 'ghost'} aria-pressed={mode === view} onClick={() => setView(mode)}>{mode === 'map' ? 'Map view' : 'List view'}</Button>)}</div>
    </div>
    {response.error && <ErrorState description="We couldn’t load the center directory." onRetry={() => setRetry(n => n + 1)} />}
    <div className={view === 'map' ? 'grid min-w-0 items-start gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(17rem,1fr)]' : 'space-y-3'}>
      {view === 'map' && <Suspense fallback={<Skeleton className="h-80" />}><WorkshopMap centers={visible} origin={origin} originLabel={originLabel} selectedId={selected?.id} focusId={requestedId} onSelect={select} /></Suspense>}
      <div className="min-w-0 space-y-3">
        {response.loading && <Skeleton className="h-32" />}
        {selected && <article data-testid="selected-workshop" aria-live="polite" className="rounded-panel border border-teal-800 bg-teal-900 p-5 text-white">
          <span className="flex items-center gap-2 text-xs font-bold text-teal-100"><MapPin size={15} />Selected workshop</span>
          <h3 className="mt-2 text-xl font-bold">{selected.name}</h3>
          <p className="mt-1 text-sm text-teal-100">{[selected.address, selected.area, selected.city].filter(Boolean).join(', ')}</p>
          {selected.working_hours && <p className="mt-3 flex items-center gap-2 text-xs text-teal-100"><Clock size={14} />{[selected.working_hours, selected.working_days].filter(Boolean).join(' · ')}</p>}
          {selected.avg_rating > 0 && <p className="mt-2 flex items-center gap-2 text-xs"><Star size={14} />{selected.avg_rating} / 5</p>}
          <div className="mt-4 flex flex-wrap items-center gap-3"><Button data-testid="book-selected-center" icon={ArrowRight} onClick={() => onBook(selected)}>Select this Center</Button><a className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold underline" href={directionsUrl(selected, origin)} target="_blank" rel="noreferrer"><Navigation size={14} />Directions</a></div>
        </article>}
        {!response.loading && !response.error && !visible.length && <EmptyState title="No matching workshops" description="Try another name or area, or increase the search radius." />}
        <ul aria-label="Workshop results" className="grid max-h-96 gap-2 overflow-y-auto p-1">{visible.map((center,index) => <li key={center.id}>
          <button data-testid={'center-result-' + center.id} type="button" aria-pressed={center.id === selected?.id} onClick={() => select(center.id)} className={'flex min-h-14 w-full items-center gap-3 rounded-control border px-3 py-2 text-left ' + (selected?.id === center.id ? 'border-accent bg-status-accepted-surface' : 'border-edge bg-surface-raised hover:bg-surface-muted')}>
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-teal-100 font-mono text-xs font-bold text-ink">{index+1}</span>
            <span className="min-w-0 flex-1"><strong className="block text-sm">{center.name}</strong><span className="text-xs text-muted">{[center.area,center.city].filter(Boolean).join(', ')}{!coordinates(center) && ' · Pin unavailable'}</span></span>
            {center.distance_km != null && <span className="shrink-0 text-xs font-semibold text-accent">{distance.format(center.distance_km)} km</span>}
          </button></li>)}</ul>
      </div>
    </div>
  </div>;
}
