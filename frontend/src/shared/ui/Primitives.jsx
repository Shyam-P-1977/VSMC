import { cloneElement, useId } from 'react';
import { AlertCircle, ChevronLeft, ChevronRight, ChevronRight as Separator } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button, IconButton } from './Button';

export function Checkbox({ label, className = '', ...props }) {
  return <label className={`flex min-h-11 w-fit items-center gap-2.5 rounded-control text-sm text-content ${className}`}><input {...props} type="checkbox" className="size-4 accent-accent" />{label}</label>;
}

export function Switch({ label, className = '', ...props }) {
  return (
    <label className={`flex min-h-11 w-fit cursor-pointer items-center gap-2.5 text-sm text-content ${className}`}>
      <input {...props} className="peer sr-only" type="checkbox" role="switch" />
      <span aria-hidden className="relative h-6 w-10 rounded-full border border-edge-strong bg-surface-muted after:absolute after:left-0.5 after:top-0.5 after:size-[1.125rem] after:rounded-full after:bg-edge-strong after:transition-transform peer-checked:border-accent peer-checked:bg-accent peer-checked:after:translate-x-4 peer-checked:after:bg-on-accent peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus peer-disabled:opacity-50" />
      {label}
    </label>
  );
}

export function Avatar({ name = '', src, size = 'md', className = '' }) {
  const initials = name.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join('') || '?';
  return <span title={name} className={`inline-grid shrink-0 place-items-center overflow-hidden rounded-full bg-status-accepted-surface font-bold text-status-accepted ${size === 'sm' ? 'size-8 text-xs' : 'size-10 text-sm'} ${className}`}>{src ? <img src={src} alt={name} className="size-full object-cover" /> : <span aria-hidden>{initials}</span>}</span>;
}

export function Tooltip({ label, children }) {
  const id = useId();
  return <span className="group relative inline-flex">{cloneElement(children, { 'aria-describedby': [children.props['aria-describedby'], id].filter(Boolean).join(' ') })}<span id={id} role="tooltip" className="pointer-events-none invisible absolute bottom-full left-1/2 z-popover mb-2 w-max max-w-48 -translate-x-1/2 rounded-control border border-edge bg-surface-overlay px-2.5 py-1.5 text-xs text-content shadow-overlay group-focus-within:visible group-hover:visible">{label}</span></span>;
}

export function PageHeader({ title, description, children, className = '', heading: Heading = 'h1', testId }) {
  return <header data-testid={testId} className={`mb-6 flex flex-wrap items-end justify-between gap-4 ${className}`}><div className="min-w-0"><Heading className="break-words text-title font-bold leading-tight text-content">{title}</Heading>{description && <p className="mt-1 max-w-prose text-sm leading-6 text-muted">{description}</p>}</div>{children && <div className="flex flex-wrap items-center gap-2">{children}</div>}</header>;
}

export function Breadcrumbs({ items = [], className = '' }) {
  return <nav aria-label="Breadcrumb" className={`min-w-0 ${className}`}><ol className="flex min-w-0 items-center gap-1.5 text-sm text-muted">{items.map(({ label, to }, index) => <li className="flex min-w-0 items-center gap-1.5" key={to || label}>{index > 0 && <Separator aria-hidden className="size-3.5 shrink-0 text-subtle" />}{to ? <Link to={to} className="truncate rounded-sm hover:text-content">{label}</Link> : <span aria-current="page" className="truncate font-semibold text-content">{label}</span>}</li>)}</ol></nav>;
}

export function Pagination({ page, total, onChange, label = 'Pagination' }) {
  return <nav aria-label={label} className="flex flex-wrap items-center justify-between gap-2"><p aria-live="polite" className="text-sm text-muted">Page {page} of {total}</p><div className="flex gap-1"><IconButton icon={ChevronLeft} label="Previous page" variant="outline" disabled={page <= 1} onClick={() => onChange(page - 1)} /><IconButton icon={ChevronRight} label="Next page" variant="outline" disabled={page >= total} onClick={() => onChange(page + 1)} /></div></nav>;
}

export function ErrorState({ title = 'Something went wrong', description, onRetry, className = '' }) {
  return <section className={`ui-panel p-5 ${className}`}><div role="alert" className="flex gap-3"><AlertCircle aria-hidden className="mt-0.5 size-5 shrink-0 text-danger" /><div><h2 className="font-semibold text-content">{title}</h2>{description && <p className="mt-1 text-sm text-muted">{description}</p>}</div></div>{onRetry && <Button className="mt-4" variant="outline" onClick={onRetry}>Try again</Button>}</section>;
}
