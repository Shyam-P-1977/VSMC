import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { Button, Input } from '../../../shared/ui';
import { useAuth } from '../../../app/context/AuthContext';
import { FormError, PasswordField } from '../AuthFields';
import { LocationFields } from './LocationFields';
import { phoneDigits, useRegistration } from './useRegistration';

const initial = { name: '', email: '', contact: '', address: '', city: 'Pune', area: '', password: '', confirmPassword: '' };

export function CustomerRegistration({ active }) {
  const navigate = useNavigate();
  const { register } = useAuth();
  const { data, setData, field, loading, error, handleSubmit } = useRegistration(initial, async form => {
    const contact = phoneDigits(form.contact);
    if (contact.length !== 10) throw new Error('Contact phone must be exactly 10 digits.');
    if (form.password.length < 8) throw new Error('Password must be at least 8 characters.');
    if (form.password !== form.confirmPassword) throw new Error('Passwords do not match.');
    await register({ name: form.name.trim(), email: form.email.trim().toLowerCase(), contact, phone: contact, address: form.address.trim(), city: form.city, area: form.area, password: form.password });
    toast.success('Account created successfully! Welcome to VSCMS.');
    navigate('/customer/centers');
  });
  const setCity = useCallback(city => setData(previous => ({ ...previous, city, area: '' })), [setData]);
  const setArea = useCallback(area => setData(previous => ({ ...previous, area })), [setData]);

  return <form onSubmit={handleSubmit} data-testid="customer-registration-form" className="grid gap-3">
    <FormError message={error} />
    <Input label="Full Name" autoComplete="name" {...field('name')} required />
    <div className="grid gap-3 sm:grid-cols-2"><Input label="Email Address" type="email" autoComplete="email" {...field('email')} required /><Input label="Contact Phone (10 Digits)" type="tel" autoComplete="tel" {...field('contact')} required /></div>
    <LocationFields active={active} city={data.city} area={data.area} onCity={setCity} onArea={setArea} />
    <Input label="Home / Delivery Address" autoComplete="street-address" {...field('address')} />
    <div className="grid gap-3 sm:grid-cols-2"><PasswordField label="Password (Min 8 Characters)" autoComplete="new-password" strength {...field('password')} required /><PasswordField label="Confirm Password" id="confirm-password" autoComplete="new-password" {...field('confirmPassword')} error={data.confirmPassword && data.confirmPassword !== data.password ? 'Passwords do not match.' : undefined} required /></div>
    <Button type="submit" isLoading={loading} icon={ArrowRight}>Create Customer Account</Button>
  </form>;
}
