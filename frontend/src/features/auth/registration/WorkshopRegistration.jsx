import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Copy } from 'lucide-react';
import toast from 'react-hot-toast';
import { Button, Input } from '../../../shared/ui';
import { centerApi } from '../../../api';
import { FormError, PasswordField } from '../AuthFields';
import { LocationFields } from './LocationFields';
import { phoneDigits, useRegistration } from './useRegistration';

const initial = { latitude: '', longitude: '', owner_name: '', owner_email: '', owner_password: '', owner_contact: '', center_name: '', address: '', city: 'Pune', area: '', pincode: '', working_hours: '09:00 - 18:00', working_days: 'Monday - Saturday', description: '' };

function WorkshopCreated({ result, onDone }) {
  async function copy() {
    try { await navigator.clipboard.writeText(result.code); toast.success('Center code copied'); }
    catch { toast.error('Copy the code manually from the screen.'); }
  }
  return <div role="status" className="grid gap-3"><CheckCircle2 aria-hidden className="size-7 text-status-completed" /><h2 className="text-xl font-bold">Service Center Registered!</h2>
    <p className="text-sm text-muted">{result.name} in {result.city} has been registered. Share the center code with technicians so they can join.</p>
    {result.code && <div className="flex flex-wrap items-center justify-between gap-2 rounded-control bg-status-accepted-surface p-3"><span className="font-mono font-bold text-status-accepted">{result.code}</span><Button variant="outline" size="sm" icon={Copy} onClick={copy}>Copy</Button></div>}
    {onDone ? <Button onClick={onDone}>Done</Button> : <Link className="flex min-h-11 w-fit items-center gap-2 font-semibold text-accent hover:underline" to={`/login?tab=center&email=${encodeURIComponent(result.email)}`}>Sign In as Center <ArrowRight aria-hidden className="size-4" /></Link>}
  </div>;
}

export function WorkshopRegistration({ active = true, onDone, inline = false }) {
  const [result, setResult] = useState(null);
  const { data, setData, field, loading, error, handleSubmit } = useRegistration(initial, async form => {
    const phone = inline ? form.owner_contact : phoneDigits(form.owner_contact);
    if (!inline && phone.length !== 10) throw new Error('Contact phone must be exactly 10 digits.');
    if (form.owner_password.length < 8) throw new Error('Password must be at least 8 characters.');
    const response = await centerApi.registerCenter({
      ...(form.latitude && form.longitude ? { latitude: Number(form.latitude), longitude: Number(form.longitude) } : {}),
      name: form.center_name, center_name: form.center_name, owner_name: form.owner_name,
      email: form.owner_email, owner_email: form.owner_email, password: form.owner_password, owner_password: form.owner_password,
      phone, owner_contact: phone, address: inline ? form.address : form.address || `${form.area || form.city}, ${form.city}`,
      city: form.city, area: form.area || form.city, pincode: form.pincode, working_hours: form.working_hours, working_days: form.working_days,
      ...(inline ? {} : { description: form.description }), state: 'Maharashtra',
    });
    setResult({ name: form.center_name, city: form.city, email: form.owner_email, code: response.center_code || response.center?.center_code });
    toast.success(response.message || 'Service center registered successfully.');
  });

  const setCity = useCallback(city => setData(previous => ({ ...previous, city, area: '', pincode: '' })), [setData]);
  const setArea = useCallback((area, pincode) => setData(previous => ({ ...previous, area, pincode })), [setData]);
  if (result) return <WorkshopCreated result={result} onDone={onDone} />;

  return <form onSubmit={handleSubmit} data-testid="workshop-registration-form" className="grid gap-4">
    <FormError message={error} />
    <fieldset className="grid gap-3"><legend className="mb-2 font-semibold">Workshop owner or manager</legend>
      <div className="grid gap-3 sm:grid-cols-2"><Input label={inline ? 'Owner Name' : 'Owner Full Name'} autoComplete="name" {...field('owner_name')} required /><Input label="Contact Phone" type="tel" autoComplete="tel" {...field('owner_contact')} required /></div>
      <div className="grid gap-3 sm:grid-cols-2"><Input label="Login Email" type="email" autoComplete="email" {...field('owner_email')} required /><PasswordField label="Account Password" autoComplete="new-password" {...field('owner_password')} strength required /></div>
    </fieldset>
    <fieldset className="grid gap-3 border-t border-edge pt-3"><legend className="pr-2 font-semibold">Workshop and location</legend>
      <Input label="Service Center Trade Name" autoComplete="organization" {...field('center_name')} required />
      <LocationFields active={active} city={data.city} area={data.area} onCity={setCity} onArea={setArea} />
      <div className="grid gap-3 sm:grid-cols-2"><Input label="Workshop latitude (optional)" type="number" min="-90" max="90" step="any" required={Boolean(data.longitude)} {...field('latitude')} /><Input label="Workshop longitude (optional)" type="number" min="-180" max="180" step="any" required={Boolean(data.latitude)} {...field('longitude')} /></div>
      <Input label="Workshop Address" autoComplete="street-address" {...field('address')} />
    </fieldset>
    <Button type="submit" icon={ArrowRight} isLoading={loading}>Register Service Center</Button>
  </form>;
}
