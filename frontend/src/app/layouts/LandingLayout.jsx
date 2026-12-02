import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, MapPin, Menu, Phone } from 'lucide-react';
import { Drawer, IconButton, ThemeToggle } from '../../shared/ui';
import { useAuth } from '../context/AuthContext';
import { dashboardPath, publicLinks } from '../navigation';
import { Brand } from './Brand';

const portals = [
  { label: 'Customer Portal', to: '/login?tab=customer' },
  { label: 'Mechanic Workbench', to: '/login?tab=mechanic' },
  { label: 'Administrative Suite', to: '/login?tab=admin' },
  { label: 'Register a workshop', to: '/register?tab=center' },
];

function PublicLinks({ onClick }) {
  return publicLinks.map(({ label, href }) => <a key={href} className="flex min-h-11 items-center rounded-control px-2 text-sm font-semibold text-muted hover:text-content" href={href} onClick={onClick}>{label}</a>);
}

function PublicActions({ authenticated, role, onClick }) {
  const primaryClass = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-control bg-yellow-signal px-4 text-sm font-bold text-ink hover:bg-yellow-hover';
  return authenticated
    ? <Link to={dashboardPath(role)} onClick={onClick} className={primaryClass}>Go to Dashboard <ArrowRight aria-hidden className="size-4" /></Link>
    : <><Link to="/login" onClick={onClick} className="flex min-h-11 items-center rounded-control px-2 text-sm font-semibold text-content hover:text-accent">Login</Link>
      <Link to="/register" onClick={onClick} className="flex min-h-11 items-center rounded-control px-2 text-sm font-semibold text-content hover:text-accent">Register</Link>
      <Link to="/login?tab=customer" onClick={onClick} className={primaryClass}>Book a Service <ArrowRight aria-hidden className="size-4" /></Link></>;
}

function Footer() {
  return <footer className="bg-ink text-white">
    <div className="mx-auto grid max-w-7xl gap-8 px-page-gutter py-12 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr]">
      <section><Brand inverse /><p className="mt-3 max-w-xs text-sm leading-6 text-teal-100/80">Find a service center, follow the work on your vehicle, and keep every invoice and receipt in one place.</p></section>
      <section><h2 className="mb-2 text-sm font-bold">Portals</h2><ul>{portals.map(({ label, to }) => <li key={to}><Link to={to} className="flex min-h-11 items-center rounded-control text-sm text-teal-100/80 hover:text-yellow-signal">{label}</Link></li>)}</ul></section>
      <section><h2 className="mb-4 text-sm font-bold">Workshop information</h2>
        <ul className="space-y-4 text-sm leading-6 text-teal-100/80">
          <li className="flex gap-2"><Clock aria-hidden className="mt-1 size-4 shrink-0 text-yellow-signal" />Mon–Sat, 9 am–6 pm</li>
          <li className="flex gap-2"><Phone aria-hidden className="mt-1 size-4 shrink-0 text-yellow-signal" /><span>1800-200-VSCMS</span></li>
          <li className="flex gap-2"><MapPin aria-hidden className="mt-1 size-4 shrink-0 text-yellow-signal" /><a href="#locations" className="underline-offset-4 hover:underline">Find a workshop near you</a></li>
        </ul>
      </section>
    </div>
    <div className="border-t border-white/15"><p className="mx-auto max-w-7xl px-page-gutter py-4 text-xs text-teal-100/80">© VSCMS. All rights reserved.</p></div>
  </footer>;
}

export function LandingLayout({ children }) {
  const { user, isAuthenticated } = useAuth();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    function update() { setScrolled(window.scrollY > 8); }
    window.addEventListener('scroll', update, { passive: true });
    queueMicrotask(update);
    return () => window.removeEventListener('scroll', update);
  }, []);
  return <div data-testid="landing-shell" className="min-h-dvh bg-surface-raised text-content">
    <a href="#public-content" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-toast focus:rounded-control focus:bg-surface-raised focus:p-3">Skip to content</a>
    <header className={`sticky top-0 z-sticky border-b border-edge ${scrolled ? 'bg-surface-raised/90 backdrop-blur-lg' : 'bg-surface-raised'}`}>
      <div className="mx-auto flex h-[4.25rem] max-w-7xl items-center justify-between gap-3 px-page-gutter">
        <Brand />
        <nav aria-label="Public navigation" className="hidden items-center gap-1 lg:flex"><PublicLinks /></nav>
        <div className="flex shrink-0 items-center gap-1"><ThemeToggle /><div className="hidden items-center gap-1 md:flex"><PublicActions authenticated={isAuthenticated} role={user?.Role} /></div><IconButton icon={Menu} label="Toggle menu" aria-expanded={open} className="lg:hidden" onClick={() => setOpen(true)} /></div>
      </div>
    </header>
    <main id="public-content" tabIndex={-1}>{children}</main>
    <Footer />
    <Drawer isOpen={open} onClose={() => setOpen(false)} title="Navigation" testId="public-navigation" width="max-w-xs">
      <nav aria-label="Public navigation" className="grid gap-1"><PublicLinks onClick={() => setOpen(false)} /></nav>
      <div className="mt-4 grid gap-1 border-t border-edge pt-4"><PublicActions authenticated={isAuthenticated} role={user?.Role} onClick={() => setOpen(false)} /></div>
    </Drawer>
  </div>;
}
