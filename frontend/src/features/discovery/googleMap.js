let pending;
export const googleKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY?.trim();

function loadGoogle() {
  if (window.google?.maps?.importLibrary) return Promise.resolve(window.google.maps);
  if (!pending) pending = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    const fail = () => { clearTimeout(timeout); script.remove(); pending = null; reject(new Error('Google Maps unavailable')); };
    const timeout = setTimeout(fail, 10000);
    window.vscmsMapsReady = () => { clearTimeout(timeout); resolve(window.google.maps); };
    script.async = true;
    script.onerror = fail;
    script.src = 'https://maps.googleapis.com/maps/api/js?' + new URLSearchParams({ key: googleKey, loading: 'async', callback: 'vscmsMapsReady', v: 'quarterly' });
    document.head.append(script);
  });
  return pending;
}

export async function googleMap(node, onSelect, onFailure) {
  const maps = await loadGoogle();
  const [{ Map }, { AdvancedMarkerElement }] = await Promise.all([maps.importLibrary('maps'), maps.importLibrary('marker')]);
  const map = new Map(node, { center: { lat: 19.4, lng: 75.1 }, zoom: 6, mapId: import.meta.env.VITE_GOOGLE_MAP_ID || 'DEMO_MAP_ID', streetViewControl: false, mapTypeControl: false, gestureHandling: 'cooperative' });
  let markers = [];
  const previous = window.gm_authFailure;
  window.gm_authFailure = onFailure;
  function clear() { markers.forEach(marker => { maps.event.clearInstanceListeners(marker); marker.map = null; }); markers = []; }
  return {
    draw(points) {
      clear();
      for (const point of points) {
        const marker = new AdvancedMarkerElement({ map, position: point.position, title: point.title, zIndex: point.origin ? 1 : 2 });
        marker.append(point.element);
        if (!point.origin) marker.addListener('click', () => onSelect(point.id));
        markers.push(marker);
      }
    },
    fit(points) {
      if (points.length === 1) { map.setCenter(points[0].position); map.setZoom(14); }
      else if (points.length) { const bounds = new maps.LatLngBounds(); points.forEach(p => bounds.extend(p.position)); map.fitBounds(bounds, 55); }
    },
    focus(position) { map.panTo(position); },
    destroy() { clear(); window.gm_authFailure = previous; maps.event.clearInstanceListeners(map); node.replaceChildren(); },
  };
}
