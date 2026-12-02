import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

export function streetMap(node, onSelect, onTileError) {
  const map = L.map(node, { scrollWheelZoom: false, zoomControl: true, zoomSnap: 0.5 }).setView([19.4, 75.1], 6);
  const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
  }).addTo(map);
  let loaded = false;
  tiles.on('tileerror', () => { if (!loaded) onTileError(true); });
  tiles.on('tileload', () => { loaded = true; onTileError(false); });
  const layer = L.layerGroup().addTo(map);
  const observer = new ResizeObserver(() => map.invalidateSize());
  observer.observe(node);
  return {
    draw(points) {
      layer.clearLayers();
      for (const point of points) {
        const marker = L.marker(point.position, {
          title: point.title, alt: point.title, keyboard: !point.origin,
          zIndexOffset: point.origin ? -20 : 10,
          icon: L.divIcon({ className: 'workshop-marker', html: point.element, iconSize: [36, 40], iconAnchor: point.origin ? [18, 10] : [18, 33] }),
        }).addTo(layer);
        if (!point.origin) marker.on('click', () => onSelect(point.id));
      }
    },
    fit(points) {
      if (points.length) map.fitBounds(L.latLngBounds(points.map(p => p.position)), { padding: [35, 35], maxZoom: 15, animate: false });
    },
    focus(position) { map.panTo(position, { animate: false }); },
    destroy() { observer.disconnect(); map.remove(); },
  };
}
