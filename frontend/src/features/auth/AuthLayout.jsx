import { Link } from 'react-router-dom';
import { ArrowRight, Car, ClipboardList, ReceiptText } from 'lucide-react';
import { Brand } from '../../app/layouts/Brand';
import { ThemeToggle } from '../../shared/ui';
import workshop from '../../assets/workshop-hero.webp';

export function AuthLayout({ title, description, children, registering = false }) {
  return <div data-testid="auth-layout" className="grid min-h-dvh bg-surface-base text-content lg:grid-cols-[minmax(20rem,.82fr)_minmax(0,1.18fr)]">
    <aside className="relative isolate hidden min-h-dvh overflow-hidden bg-ink px-10 py-9 text-white lg:flex lg:flex-col">
      <img src={workshop} alt="" width={1440} height={960} className="absolute inset-0 -z-20 size-full object-cover object-[58%_center]" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/20 to-ink/45" />
      <Brand inverse />
      <div className="mt-auto max-w-md pt-36">
        <h2 className="font-display text-5xl font-semibold uppercase leading-tight">Every service, in view.</h2>
        <ul className="mt-5 grid gap-3 text-sm font-medium text-teal-100">
          {[[Car, 'A digital garage for every vehicle'], [ClipboardList, 'Appointments and repair progress'], [ReceiptText, 'Itemized invoices and receipts']].map(([Icon, label]) => <li key={label} className="flex items-center gap-2"><Icon aria-hidden className="size-4 text-yellow-signal" />{label}</li>)}
        </ul>
      </div>
    </aside>
    <main className="grid min-w-0 content-start gap-6 p-page-gutter sm:gap-9">
      <header className="flex min-h-11 flex-wrap items-center justify-between gap-2"><Brand className="lg:invisible" /><div className="flex items-center gap-2"><Link to={registering ? '/login' : '/register'} className="flex min-h-11 items-center gap-1.5 rounded-control px-2 text-sm font-semibold text-accent hover:underline">{registering ? 'Sign In Instead' : 'Create account'}<ArrowRight aria-hidden className="size-4" /></Link><ThemeToggle /></div></header>
      <div className={`mx-auto w-full ${registering ? 'max-w-[42rem]' : 'max-w-md pt-3 sm:pt-10'}`}>
        <h1 className="text-title font-bold leading-tight">{title}</h1>
        <p className="mb-5 mt-2 text-sm leading-6 text-muted">{description}</p>
        <div className="ui-panel p-4 sm:p-6">{children}</div>
      </div>
    </main>
  </div>;
}
