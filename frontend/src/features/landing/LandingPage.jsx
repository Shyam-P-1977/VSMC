import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, MapPin } from 'lucide-react';
import toast from 'react-hot-toast';
import { LandingLayout } from '../../app/layouts/LandingLayout';
import { Button, Select, Squiggle } from '../../shared/ui';
import { catalogApi, centerApi } from '../../api';
import apiClient from '../../api/client';
import { useAuth } from '../../app/context/AuthContext';
import { RegisterCenterModal } from './RegisterCenterModal';
import { Benefits, ContactAndAction, HowItWorks, ServiceCatalog, TestimonialsAndFaq, TrustStrip, WorkshopLocator } from './LandingContent';
import workshop from '../../assets/workshop-hero.webp';

const initialCities = ['Pune', 'Mumbai', 'Nashik', 'Nagpur'];

export function LandingPage() {
  const navigate = useNavigate();
  const { updateLocation, isAuthenticated } = useAuth();
  const [city, setCity] = useState('Pune');
  const [area, setArea] = useState('');
  const [cities, setCities] = useState(initialCities);
  const [areas, setAreas] = useState([]);
  const [services, setServices] = useState([]);
  const [areasLoading, setAreasLoading] = useState(true);
  const [servicesLoading, setServicesLoading] = useState(true);
  const [servicesError, setServicesError] = useState(false);
  const [registerOpen, setRegisterOpen] = useState(false);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    let current = true;
    apiClient.get('/health').catch(() => {});
    centerApi.getCities().then(result => { if (current && result.cities?.length) setCities(result.cities.map(item => typeof item === 'string' ? item : item.name)); }).catch(() => {});
    catalogApi.getServices().then(result => { if (current) setServices(result.services || []); }).catch(() => { if (current) setServicesError(true); }).finally(() => { if (current) setServicesLoading(false); });
    return () => { current = false; };
  }, []);

  useEffect(() => {
    let current = true;
    centerApi.getAreas(city).then(result => {
      if (!current) return;
      setAreas(result.areas || []);
      setArea(result.areas?.[0]?.name || '');
    }).catch(() => { if (current) setAreas([]); }).finally(() => { if (current) setAreasLoading(false); });
    return () => { current = false; };
  }, [city]);

  async function find(event) {
    event.preventDefault();
    if (!area) { toast.error('Select a service area first'); return; }
    setSearching(true);
    try {
      const location = areas.find(item => item.name === area);
      if (isAuthenticated) {
        await updateLocation({ city, area, state: 'Maharashtra', latitude: location?.lat, longitude: location?.lng });
        navigate('/customer/centers');
      } else {
        navigate('/login?tab=customer', { state: { serviceArea: { city, area, latitude: location?.lat, longitude: location?.lng } } });
      }
    } catch { navigate('/login?tab=customer'); }
    finally { setSearching(false); }
  }

  function book(center) {
    sessionStorage.setItem('vscms_selected_center', JSON.stringify(center));
    navigate(`/customer/book?center_id=${center.id}`);
  }

  return <LandingLayout>
    <section data-testid="landing-hero" className="overflow-hidden bg-surface-base">
      <div className="mx-auto grid max-w-7xl items-center gap-8 px-page-gutter py-10 sm:py-14 lg:grid-cols-[.95fr_1.05fr] lg:gap-12 lg:py-16">
        <div className="min-w-0">
          <p className="mb-4 flex items-center gap-2 text-sm font-bold text-accent"><MapPin aria-hidden className="size-4" /> Service centers across Maharashtra</p>
          <h1 className="max-w-[14ch] font-display text-display font-semibold uppercase leading-[.98] tracking-tight">Car care you <span className="text-accent">can follow.</span></h1>
          <Squiggle className="my-3 w-24 text-yellow-signal" />
          <p className="max-w-sm text-body leading-relaxed text-muted">Book a workshop, follow the repair, and see exactly what you pay for.</p>
          <form onSubmit={find} data-testid="workshop-search" className="ui-panel mt-6 grid gap-2 p-3 sm:grid-cols-2">
            <Select label="City" value={city} onChange={event => { setAreasLoading(true); setAreas([]); setArea(''); setCity(event.target.value); }} options={cities.map(value => ({ value, label: value }))} />
            <Select label="Area" value={area} onChange={event => setArea(event.target.value)} disabled={areasLoading || !areas.length} options={areas.length ? areas.map(item => ({ value: item.name, label: item.name })) : [{ value: '', label: areasLoading ? 'Loading areasâ€¦' : 'No areas available' }]} />
            <Button type="submit" icon={ArrowRight} isLoading={searching} disabled={!area} className="sm:col-span-2">Find a workshop</Button>
          </form>
        </div>
        <figure className="relative isolate aspect-[5/4] min-w-0 overflow-hidden rounded-overlay bg-ink shadow-overlay sm:aspect-[6/5]">
          <img src={workshop} alt="Graphite car in a teal-lit professional service bay" fetchPriority="high" width={1440} height={960} className="absolute inset-0 size-full object-cover object-[54%_center]" />
          <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink/55 via-transparent to-transparent" />
          <figcaption className="absolute inset-x-0 bottom-0 flex flex-wrap items-center gap-2 p-4 text-xs font-semibold text-white sm:p-6"><span className="size-2 rounded-full bg-yellow-signal" /> Book, track, and pay in one place</figcaption>
        </figure>
      </div>
    </section>
    <TrustStrip />
    <ServiceCatalog services={services} loading={servicesLoading} error={servicesError} />
    <Benefits />
    <HowItWorks />
    <WorkshopLocator onBook={book} onRegister={() => setRegisterOpen(true)} />
    <TestimonialsAndFaq />
    <ContactAndAction />
    <RegisterCenterModal isOpen={registerOpen} onClose={() => setRegisterOpen(false)} />
  </LandingLayout>;
}
