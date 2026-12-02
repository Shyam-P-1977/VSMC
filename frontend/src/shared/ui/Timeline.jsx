import { StatusBadge } from './Badge';

export function Timeline({ events = [], className = '' }) {
  if (!events.length) return <p className="text-xs text-muted">No timeline history recorded yet.</p>;
  return (
    <ol aria-label="Status history" className={`ml-1.5 grid gap-4 border-l border-edge pl-5 ${className}`}>
      {events.map((event, index) => (
        <li key={event.History_ID || index} className="relative">
          <span aria-hidden className={`absolute -left-[1.55rem] top-2 size-2 rounded-full ring-4 ring-surface-raised ${index === events.length - 1 ? 'bg-accent' : 'bg-edge-strong'}`} />
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={event.Status} />
            {event.Timestamp && <time dateTime={event.Timestamp} className="font-mono text-xs text-muted">{new Date(event.Timestamp).toLocaleString()}</time>}
            {event.Changed_By_Name && <span className="text-xs text-muted">by {event.Changed_By_Name}</span>}
          </div>
          {event.Note && <p className="mt-1 text-sm leading-6 text-muted">{event.Note}</p>}
        </li>
      ))}
    </ol>
  );
}
