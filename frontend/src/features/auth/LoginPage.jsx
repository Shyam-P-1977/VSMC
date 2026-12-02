import { useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowRight, Building2, Car, Mail, Shield, Wrench } from 'lucide-react';
import { Button, Input, Tabs } from '../../shared/ui';
import { useAuth } from '../../app/context/AuthContext';
import { AuthLayout } from './AuthLayout';
import { FormError, PasswordField } from './AuthFields';

const roles = [{ id: 'customer', label: 'Customer', icon: Car }, { id: 'center', label: 'Center', icon: Building2 }, { id: 'mechanic', label: 'Mechanic', icon: Wrench }, { id: 'platform_admin', label: 'Platform', icon: Shield }];
const demos = import.meta.env.DEV ? {
  customer: ['cust1@vscms.com', 'Cust@123'], center: ['center1@vscms.com', 'Center@123'],
  mechanic: ['mech1@vscms.com', 'Mech@123'], platform_admin: ['platform@vscms.com', 'Platform@123'],
} : null;

function LoginForm({ params }) {
  const navigate = useNavigate();
  const returnState = useLocation().state;
  const from = returnState?.from;
  const { login } = useAuth();
  const tab = params.get('tab');
  const initialRole = ['admin', 'center'].includes(tab) ? 'center' : ['platform', 'platform_admin'].includes(tab) ? 'platform_admin' : tab === 'mechanic' ? 'mechanic' : 'customer';
  const [role, setRole] = useState(initialRole);
  const [email, setEmail] = useState(params.get('email') || '');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(event) {
    event.preventDefault();
    if (loading) return;
    if (!email.trim() || !password) { setError('Enter your email address and password.'); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) { setError('Enter a valid email address.'); return; }
    setError('');
    setLoading(true);
    try {
      const user = await login(email.trim(), password, tab === 'admin' && role === 'center' ? 'admin' : role);
      toast.success(`Welcome back, ${user.Name}!`);
      if (user.Role === 'platform_admin') navigate('/platform');
      else if (['admin', 'center'].includes(user.Role)) navigate('/admin/dashboard');
      else if (user.Role === 'mechanic') navigate('/mechanic');
      else {
        if (from?.pathname === '/customer/book') { navigate(from.pathname + (from.search || ''), { replace: true }); return; }
        if (returnState?.serviceArea) { navigate('/customer/location', { state: { serviceArea: returnState.serviceArea }, replace: true }); return; }
        const hasLocation = Boolean((user.City && user.Area) || (user.city && user.area));
        const plate = params.get('plate');
        const destination = !hasLocation ? '/customer/location' : plate ? '/customer/book' : '/customer/centers';
        navigate(plate ? `${destination}?plate=${encodeURIComponent(plate)}` : destination);
      }
    } catch (failure) {
      setError(failure.response?.data?.error || 'Sign-in failed. Check your details and try again.');
    } finally { setLoading(false); }
  }

  return <>
    <Tabs id="login-roles" tabs={roles.map(item => ({ ...item, panelId: 'login-form' }))} activeTab={role} label="Sign-in role" onChange={value => { setRole(value); setError(''); }} className="mb-4" />
    <form id="login-form" role="tabpanel" aria-labelledby={`login-roles-tab-${role}`} noValidate onSubmit={submit} data-testid="login-form" className="grid gap-4">
      <FormError message={error} />
      <Input label="Email Address" name="email" type="email" icon={Mail} placeholder="name@example.com" autoComplete="username" value={email} onChange={event => setEmail(event.target.value)} required />
      <PasswordField name="password" autoComplete="current-password" value={password} onChange={event => setPassword(event.target.value)} required />
      <Button type="submit" size="lg" isLoading={loading} icon={ArrowRight} data-testid="login-submit">Sign In as {roles.find(item => item.id === role).label}</Button>
      {demos && <div className="flex flex-wrap items-center justify-between gap-2 border-t border-edge pt-3"><span className="text-xs text-muted">For a seeded development database</span><Button variant="outline" size="sm" onClick={() => { const [demoEmail, demoPassword] = demos[role]; setEmail(demoEmail); setPassword(demoPassword); setError(''); }}>Use demo account</Button></div>}
    </form>
    <p className="mt-4 text-sm text-muted">Need an account? <Link to="/register" className="font-semibold text-accent underline-offset-4 hover:underline">Register as Customer, Workshop, or Mechanic →</Link></p>
  </>;
}

export function LoginPage() {
  const [params] = useSearchParams();
  return <AuthLayout title="Sign In to VSCMS" description="Choose your role to open the right workspace."><LoginForm key={params.toString()} params={params} /></AuthLayout>;
}
