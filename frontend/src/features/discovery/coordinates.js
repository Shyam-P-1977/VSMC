export function coordinates(value) {
  const latitude = value?.latitude ?? value?.lat;
  const longitude = value?.longitude ?? value?.lng;
  if ([latitude, longitude].some(n => n == null || String(n).trim() === '')) return null;
  const lat = Number(latitude);
  const lng = Number(longitude);
  return Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? { lat, lng } : null;
}

export function currentPosition() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) { reject(new Error('Your browser cannot share its location. Choose an area manually.')); return; }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => resolve({ lat: coords.latitude, lng: coords.longitude }),
      error => reject(new Error(error.code === 1 ? 'Location access was declined. Choose an area or allow location in your browser.' : 'Location is unavailable. Try again outdoors or choose an area.')),
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 30000 }
    );
  });
}

export function directionsUrl(center, origin) {
  const point = coordinates(center);
  const destination = point ? [point.lat, point.lng].join(',') : [center.name, center.address, center.city].filter(Boolean).join(', ');
  const query = new URLSearchParams({ api: '1', destination, travelmode: 'driving' });
  if (origin) query.set('origin', [origin.lat, origin.lng].join(','));
  return 'https://www.google.com/maps/dir/?' + query;
}
