import { Building2, CalendarDays, Car, ChartNoAxesCombined, CircleHelp, ClipboardList, FileText, Gauge, Inbox, LayoutGrid, MapPin, Package, Receipt, Settings, Shield, Users, Wrench } from 'lucide-react';

const customer = [
  { label: 'Overview', path: '/dashboard', icon: LayoutGrid },
  { label: 'Nearby Workshops', path: '/customer/centers', icon: MapPin },
  { label: 'Book a Service', path: '/customer/book', icon: CalendarDays, aliases: ['/dashboard/book'] },
  { label: 'My Bookings', path: '/customer/bookings', icon: ClipboardList, aliases: ['/dashboard/bookings'] },
  { label: 'My Vehicles', path: '/dashboard/vehicles', icon: Car },
  { label: 'Invoices & Pay', path: '/dashboard/invoices', icon: FileText },
  { label: 'My Receipts', path: '/customer/receipts', icon: Receipt },
  { label: 'My Profile', path: '/dashboard/profile', icon: Settings },
];
const center = [
  { label: 'Command Center', path: '/admin/dashboard', icon: Gauge, aliases: ['/admin'] },
  { label: 'Appointment Requests', path: '/admin/bookings', icon: CalendarDays },
  { label: 'Mechanics Roster', path: '/admin/mechanics', icon: Wrench },
  { label: 'Customer Directory', path: '/admin/customers', icon: Users },
  { label: 'Services & Slots', path: '/admin/services', icon: ClipboardList },
  { label: 'Spare Parts Stock', path: '/admin/inventory', icon: Package },
  { label: 'Invoices & Ledger', path: '/admin/invoices', icon: FileText },
  { label: 'Performance Reports', path: '/admin/reports', icon: ChartNoAxesCombined },
  { label: 'Messages', path: '/admin/messages', icon: Inbox },
  { label: 'Workshop Profile', path: '/admin/profile', icon: Building2 },
];
const mechanic = [
  { label: 'My Workbench', path: '/mechanic', icon: Wrench },
  { label: 'Completed Jobs', path: '/mechanic/history', icon: FileText },
  { label: 'My Profile', path: '/mechanic/profile', icon: Settings },
];
const platform = [{ label: 'Platform Hub', path: '/platform', icon: Shield, aliases: ['/platform/centers'] }];
const portals = { customer, center, admin: center, mechanic, platform_admin: platform };
const labels = { customer: 'Customer portal', center: 'Workshop', admin: 'Workshop', mechanic: 'Service bay', platform_admin: 'Platform' };

export const publicLinks = [{ label: 'Services', href: '#services' }, { label: 'Why Us', href: '#benefits' }, { label: 'How It Works', href: '#how-it-works' }, { label: 'Locations', href: '#locations' }];
export const support = { label: 'Help and information', path: '/#faq', icon: CircleHelp };
export const roleLinks = role => portals[role] || customer;
export const roleLabel = role => labels[role] || 'Workspace';
export const dashboardPath = role => role ? roleLinks(role)[0].path : '/login';
export const linkIsActive = (link, path) => [link.path, ...(link.aliases || [])].some(candidate => path === candidate)
  || link.path === '/customer/bookings' && path.startsWith('/customer/bookings/');
