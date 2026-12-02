import { cva } from 'class-variance-authority';

const pill = cva('inline-flex max-w-full items-center gap-1.5 rounded-full border border-current/15 font-semibold leading-4', {
  variants: {
    size: { sm: 'px-2 py-0.5 text-[.6875rem]', md: 'px-2.5 py-1 text-xs', lg: 'px-3 py-1.5 text-sm' },
    tone: {
      accepted: 'bg-status-accepted-surface text-status-accepted',
      pending: 'bg-status-pending-surface text-status-pending',
      assigned: 'bg-status-assigned-surface text-status-assigned',
      'in-progress': 'bg-status-in-progress-surface text-status-in-progress',
      'awaiting-parts': 'bg-status-awaiting-parts-surface text-status-awaiting-parts',
      completed: 'bg-status-completed-surface text-status-completed',
      cancelled: 'bg-status-cancelled-surface text-status-cancelled',
      rejected: 'bg-status-rejected-surface text-status-rejected',
      signal: 'bg-yellow-signal text-ink',
    },
  },
  defaultVariants: { size: 'md', tone: 'accepted' }
});

const tones = { teal: 'accepted', yellow: 'signal', gray: 'cancelled', rose: 'rejected', amber: 'pending', emerald: 'completed', blue: 'assigned' };
const statusTones = {
  'pending approval': 'pending', pending: 'pending', accepted: 'accepted', approved: 'accepted', assigned: 'assigned',
  'in progress': 'in-progress', 'awaiting parts': 'awaiting-parts', completed: 'completed', paid: 'completed',
  success: 'completed', cancelled: 'cancelled', suspended: 'cancelled', rejected: 'rejected', unpaid: 'rejected', failed: 'rejected',
};

export function Badge({ children, variant = 'teal', size, className, icon: Icon, ...props }) {
  return <span {...props} className={pill({ tone: tones[variant], size, className })}>{Icon && <Icon aria-hidden className="size-3.5 shrink-0" />}{children}</span>;
}

export function StatusBadge({ status, className, ...props }) {
  const tone = statusTones[String(status ?? '').toLowerCase()] ?? 'cancelled';
  return <span {...props} className={pill({ tone, className })}><span aria-hidden className="size-1.5 shrink-0 rounded-full bg-current" />{status || 'Unknown'}</span>;
}

export { StatusBadge as StatusPill };
