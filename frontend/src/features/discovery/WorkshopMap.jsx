import { useEffect, useMemo, useRef, useState } from 'react';
import { Maximize, Navigation } from 'lucide-react';
import { Button } from '../../shared/ui';
import { coordinates } from './coordinates';
import { googleKey, googleMap } from './googleMap';
import './locator.css';

function point(position, title, index, id, origin = false) {
  const element = document.createElement('span');
  element.className = origin ? 'location-dot' : 'workshop-pin';
  element.textContent = origin ? '●' : String(index + 1);
  element.title = title;
  if (!origin) element.dataset.testid = 'center-pin-' + id;
  else element.dataset.testid = 'location-pin';
  return { position, title, element, id, origin };
}

export default function WorkshopMap({ centers, origin, originLabel, selectedId, focusId, onSelect }) {
  const host = useRef(null);
  const selectRef = useRef(onSelect);
  const [group, setGroup] = useState(null);
  const [driver, setDriver] = useState(null);
  const [fallback, setFallback] = useState(false);
  const [tileError, setTileError] = useState(false);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  const points = useMemo(() => {
    const records = centers.flatMap((center, index) => {
      const position = coordinates(center);
      return position ? [point(position, center.name, index, center.id)] : [];
    });
    const groups = new Map();
    for (const record of records) {
      const key = record.position.lat + ',' + record.position.lng;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(record);
    }
    const grouped = Array.from(groups.values(), members => {
      const marker = members[0];
      marker.members = members.map(m => ({ id: m.id, title: m.title }));
      if (members.length > 1) { marker.title = members.length + ' workshops at this location'; marker.element.textContent = String(members.length) + '?'; marker.element.title = marker.title; }
      return marker;
    });
    if (origin) grouped.push(point(origin, originLabel, 0, null, true));
    return grouped;
  }, [centers, origin, originLabel]);

  useEffect(() => {
    selectRef.current = id => {
      const marker = points.find(p => !p.origin && p.id === id);
      if (marker?.members.length > 1) setGroup(marker);
      else { setGroup(null); onSelect(id); }
    };
  }, [points, onSelect]);
  useEffect(() => {
    let disposed = false;
    let instance;
    const node = document.createElement('div');
    node.className = 'h-full w-full';
    host.current.replaceChildren(node);
    const select = id => selectRef.current(id);
    async function mount() {
      if (googleKey && !fallback) instance = await googleMap(node, select, () => setFallback(true));
      else { const { streetMap } = await import('./streetMap'); if (disposed) return; instance = streetMap(node, select, setTileError); }
      if (disposed) instance.destroy();
      else setDriver(instance);
    }
    mount().catch(() => { if (!disposed) { if (googleKey && !fallback) setFallback(true); else setFailed(true); } });
    return () => { disposed = true; instance?.destroy(); node.remove(); };
  }, [fallback, attempt]);
  useEffect(() => { if (driver) { driver.draw(points); driver.fit(points); } }, [driver, points]);
  useEffect(() => {
    for (const marker of points) {
      marker.element.classList.toggle('is-selected', marker.members?.some(member => member.id === selectedId));
      if (marker.members?.some(member => member.id === focusId)) driver?.focus(marker.position);
    }
  }, [driver, points, selectedId, focusId]);
  return <section aria-label="Interactive service center map" data-testid="center-map" className="ui-panel isolate overflow-hidden">
    <div ref={host} className="locator-canvas relative z-0 bg-surface-muted" />
    {group && points.includes(group) && <div className="border-t border-edge p-3"><p className="text-sm font-bold">Workshops at this pin</p><div className="mt-2 flex flex-wrap gap-1">{group.members.map(m => <Button key={m.id} size="sm" variant="outline" onClick={() => { onSelect(m.id); setGroup(null); }}>{m.title}</Button>)}</div></div>}
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-edge px-4 py-2 text-xs text-muted">
      <span className="flex flex-wrap gap-3"><span className="font-semibold text-accent">◆ Workshop</span>{origin && <span><Navigation aria-hidden className="mr-1 inline size-3" />{originLabel}</span>}</span>
      <Button size="sm" variant="ghost" icon={Maximize} onClick={() => driver?.fit(points)}>Show all pins</Button>
    </div>
    {(tileError || failed) && <p role="status" className="px-4 pb-3 text-sm text-muted">Map imagery is unavailable. You can still choose a workshop below or open directions.{failed && <Button size="sm" variant="ghost" onClick={() => { setFailed(false); setAttempt(n => n + 1); }}>Retry map</Button>}</p>}
  </section>;
}
