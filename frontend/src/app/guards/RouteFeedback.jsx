import { Link } from 'react-router-dom';
import { ArrowRight, Compass, LockKeyhole } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { dashboardPath } from '../navigation';
import { Brand } from '../layouts/Brand';
import { Skeleton } from '../../shared/ui/Skeleton';

export function RouteLoading({ message = 'Loading workspace' }) {
  return <main className="mx-auto min-h-dvh max-w-7xl px-page-gutter py-10" aria-busy="true">
    <p className="mb-4 text-sm font-semibold text-muted" role="status">{message}</p>
    <div className="grid gap-4 sm:grid-cols-3" aria-hidden><Skeleton className="h-12 sm:col-span-3" />{[1, 2, 3].map(card => <Skeleton className="h-36" key={card} />)}<Skeleton className="h-64 sm:col-span-3" /></div>
  </main>;
}

export function RouteFeedback({ code }) {
  const { user } = useAuth();
  const forbidden = code === 403;
  const Icon = forbidden ? LockKeyhole : Compass;
  const title = forbidden ? 'You don’t have access to this page' : 'Page not found';
  return <main data-testid={`route-${code}`} className="mx-auto grid min-h-dvh max-w-4xl content-start gap-20 px-page-gutter py-6">
    <Brand />
    <section className="ui-panel grid justify-items-start gap-4 p-7 sm:p-12">
      <span className="grid size-12 place-items-center rounded-control bg-status-accepted-surface text-accent"><Icon aria-hidden className="size-5" /></span>
      <span className="font-mono text-sm font-semibold text-muted">{code}</span>
      <h1 className="text-title font-bold leading-tight">{title}</h1>
      <p className="max-w-md text-sm leading-6 text-muted">{forbidden ? 'This page is available to a different VSCMS role. Return to your workspace to continue.' : 'The address may have changed, or this page may have been moved.'}</p>
      <Link to={user ? dashboardPath(user.Role) : '/'} className="inline-flex min-h-11 items-center gap-2 rounded-control bg-yellow-signal px-4 text-sm font-bold text-ink hover:bg-yellow-hover">{user ? 'Back to workspace' : 'Back to home'} <ArrowRight aria-hidden className="size-4" /></Link>
    </section>
  </main>;
}
