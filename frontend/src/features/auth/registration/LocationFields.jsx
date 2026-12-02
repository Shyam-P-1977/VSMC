import { useEffect, useId, useState } from 'react';
import { centerApi } from '../../../api';
import { Select } from '../../../shared/ui';

const defaults = ['Pune', 'Mumbai', 'Nashik', 'Nagpur', 'Thane'];

export function LocationFields({ active = true, city, area, onCity, onArea }) {
  const id = useId();
  const [cities, setCities] = useState(defaults);
  const [locations, setLocations] = useState({ city: '', areas: [] });
  useEffect(() => {
    if (!active) return;
    let current = true;
    centerApi.getCities().then(result => {
      if (current && result.cities?.length) setCities(result.cities.map(item => typeof item === 'string' ? item : item.name));
    }).catch(() => {});
    return () => { current = false; };
  }, [active]);
  useEffect(() => {
    if (!active || !city) return;
    let current = true;
    centerApi.getAreas(city).then(result => { if (current) setLocations({ city, areas: result.areas || [] }); })
      .catch(() => { if (current) setLocations({ city, areas: [] }); });
    return () => { current = false; };
  }, [active, city]);
  const areas = locations.city === city ? locations.areas : [];
  const chosen = areas.find(item => item.name === area) || areas[0];
  useEffect(() => {
    if (active && chosen && chosen.name !== area) onArea(chosen.name, chosen.pincode || '');
  }, [active, area, chosen, onArea]);
  return <div className="grid gap-3 sm:grid-cols-2">
    <Select id={`${id}-city`} label="City" value={city} onChange={event => onCity(event.target.value)} options={cities.map(value => ({ value, label: value }))} />
    <Select id={`${id}-area`} label="Area / Locality" value={chosen?.name || area || ''} onChange={event => {
      const match = areas.find(item => item.name === event.target.value);
      onArea(event.target.value, match?.pincode || '');
    }} options={areas.length ? areas.map(item => ({ value: item.name, label: item.name })) : [{ value: '', label: `${city} Central` }]} />
  </div>;
}
