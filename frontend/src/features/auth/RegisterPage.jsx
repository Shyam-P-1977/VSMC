import { Link, useSearchParams } from 'react-router-dom';
import { Building2, Car, Wrench } from 'lucide-react';
import { Tabs } from '../../shared/ui/Tabs';
import { AuthLayout } from './AuthLayout';
import { CustomerRegistration } from './registration/CustomerRegistration';
import { WorkshopRegistration } from './registration/WorkshopRegistration';
import { MechanicRegistration } from './registration/MechanicRegistration';

const roles = [{ id: 'customer', label: 'Customer', icon: Car }, { id: 'center', label: 'Service Center', icon: Building2 }, { id: 'mechanic', label: 'Mechanic', icon: Wrench }];
const tabs = roles.map(role => ({ ...role, panelId: `registration-${role.id}` }));

export function RegisterPage() {
  const [params, setParams] = useSearchParams();
  const requested = params.get('tab');
  const role = roles.some(item => item.id === requested) ? requested : 'customer';
  const panel = id => ({ id: `registration-${id}`, role: 'tabpanel', 'aria-labelledby': `register-roles-tab-${id}`, hidden: id !== role });

  return <AuthLayout title="Create Your VSCMS Account" description="Choose the kind of account you need. A technician needs a code from their workshop." registering>
    <Tabs id="register-roles" tabs={tabs} activeTab={role} onChange={value => setParams(previous => { const next = new URLSearchParams(previous); next.set('tab', value); return next; })} label="Account type" className="mb-4" />
    <div {...panel('customer')}><CustomerRegistration active={role === 'customer'} /></div>
    <div {...panel('center')}><WorkshopRegistration active={role === 'center'} /></div>
    <div {...panel('mechanic')}><MechanicRegistration key={params.get('center_code') || ''} initialCode={params.get('center_code') || ''} /></div>
    <p className="mt-4 text-sm text-muted">Already registered? <Link to="/login" className="font-semibold text-accent hover:underline">Sign in</Link></p>
  </AuthLayout>;
}
