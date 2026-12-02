import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { Button, Input, Select } from '../../../shared/ui';
import { useAuth } from '../../../app/context/AuthContext';
import { centerApi } from '../../../api';
import { FormError, PasswordField } from '../AuthFields';
import { phoneDigits, useRegistration } from './useRegistration';

const specialties = ['Engine & Powertrain Specialist', 'Electrical, Battery & AC Specialist', 'Brakes, Tyres & Suspension Expert', 'Diagnostics & ECU Tuning', 'Transmission & Gearbox Expert', 'General Periodic Maintenance'];
const years = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20];
const initial = { name: '', email: '', phone: '', password: '', confirmPassword: '', center_code: '', specialization: specialties[0], experience_years: 4 };

export function MechanicRegistration({ initialCode }) {
  const navigate = useNavigate();
  const { registerMechanic } = useAuth();
  const [verification, setVerification] = useState(null);
  const [verifying, setVerifying] = useState(false);
  const serial = useRef(0);
  const { data, setData, field, loading, error, handleSubmit } = useRegistration({ ...initial, center_code: initialCode }, async form => {
    const contact = phoneDigits(form.phone);
    if (contact.length !== 10) throw new Error('Contact phone must be exactly 10 digits.');
    if (form.password.length < 8) throw new Error('Password must be at least 8 characters.');
    if (form.password !== form.confirmPassword) throw new Error('Passwords do not match.');
    const result = await registerMechanic({ name: form.name.trim(), email: form.email.trim().toLowerCase(), phone: contact, contact, password: form.password, center_code: form.center_code.trim().toUpperCase(), specialization: form.specialization, experience_years: Number(form.experience_years) || 3 });
    toast.success(result.message || 'Technician registered successfully!');
    navigate('/mechanic');
  });
  const verify = useCallback(async value => {
    const code = value.trim().toUpperCase();
    if (!code) return;
    const id = ++serial.current;
    setVerifying(true);
    try {
      const result = await centerApi.verifyCenterCode(code);
      if (serial.current === id) setVerification(result.valid && result.center ? { center: result.center } : { error: 'Center code not found. Check it with your workshop owner.' });
    } catch (failure) {
      if (serial.current === id) setVerification({ error: failure.response?.data?.error || 'The center code could not be verified.' });
    } finally { if (serial.current === id) setVerifying(false); }
  }, []);
  useEffect(() => { if (initialCode) queueMicrotask(() => verify(initialCode)); }, [initialCode, verify]);

  return <form onSubmit={handleSubmit} data-testid="mechanic-registration-form" className="grid gap-4">
    <FormError message={error} />
    <fieldset className="grid gap-2 rounded-panel border border-edge bg-surface-base p-3">
      <legend className="px-1 font-semibold">Service Center Workshop Code</legend>
      <div className="grid items-end gap-2 sm:grid-cols-[1fr_auto]">
        <Input label="Center code" name="center_code" className="font-mono" value={data.center_code} placeholder="e.g. VSC-PUN-7K2M" error={verification?.error} required onBlur={() => verify(data.center_code)} onChange={event => { serial.current += 1; setVerifying(false); setVerification(null); setData(previous => ({ ...previous, center_code: event.target.value.toUpperCase() })); }} />
        <Button variant="outline" onClick={() => verify(data.center_code)} isLoading={verifying}>Verify Code</Button>
      </div>
      {verification?.center && <p role="status" className="flex items-start gap-2 text-sm text-status-completed"><CheckCircle2 aria-hidden className="size-4" /> Verified: {verification.center.name}</p>}
      <p className="text-xs text-muted">Ask your workshop manager for the center code.</p>
    </fieldset>
    <div className="grid gap-3 sm:grid-cols-2"><Input label="Technician Full Name" autoComplete="name" {...field('name')} required /><Input label="Contact Phone (10 Digits)" type="tel" autoComplete="tel" id="mechanic-phone" {...field('phone')} required /></div>
    <Input label="Staff Login Email" type="email" autoComplete="email" {...field('email')} required />
    <div className="grid gap-3 sm:grid-cols-2"><Select label="Specialization" {...field('specialization')} options={specialties.map(value => ({ value, label: value }))} /><Select label="Experience" {...field('experience_years')} options={years.map(value => ({ value, label: `${value} ${value === 1 ? 'year' : 'years'}` }))} /></div>
    <div className="grid gap-3 sm:grid-cols-2"><PasswordField label="Password (Min 8 Chars)" strength autoComplete="new-password" {...field('password')} required /><PasswordField label="Confirm Password" id="confirm-technician-password" autoComplete="new-password" {...field('confirmPassword')} error={data.confirmPassword && data.password !== data.confirmPassword ? 'Passwords do not match.' : undefined} required /></div>
    <Button type="submit" isLoading={loading} icon={ArrowRight}>Register as Mechanic</Button>
  </form>;
}
