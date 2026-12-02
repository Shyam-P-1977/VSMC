import { Inbox } from 'lucide-react';
import { Button } from './Button';

export function EmptyState({ title = 'No data available', description = 'There are no records to display.', icon: Icon = Inbox, actionLabel, onAction, className = '' }) {
  return (
    <section className={`grid justify-items-center gap-2 rounded-panel border border-dashed border-edge-strong bg-surface-raised px-4 py-10 text-center ${className}`}>
      <span className="mb-2 grid size-11 place-items-center rounded-control bg-surface-muted text-accent"><Icon aria-hidden className="size-5" /></span>
      <h3 className="text-lg font-bold text-content">{title}</h3>
      {description && <p className="max-w-sm text-sm text-muted">{description}</p>}
      {actionLabel && onAction && <Button className="mt-2" onClick={onAction} variant="outline">{actionLabel}</Button>}
    </section>
  );
}
