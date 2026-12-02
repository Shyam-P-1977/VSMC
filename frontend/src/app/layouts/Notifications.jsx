import { useEffect, useId, useRef, useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { notificationApi } from '../../api';
import { Button } from '../../shared/ui/Button';

export function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);
  const [unavailable, setUnavailable] = useState(false);
  const [open, setOpen] = useState(false);
  const section = useRef(null);
  const trigger = useRef(null);
  const first = useRef(null);
  const id = useId();

  useEffect(() => {
    let active = true;
    async function refresh() {
      try {
        const result = await notificationApi.list();
        if (!active) return;
        setNotifications(result.notifications || []);
        setUnread(result.unread_count || 0);
        setUnavailable(false);
      } catch {
        if (active) setUnavailable(true);
      }
    }
    void refresh();
    const interval = window.setInterval(refresh, 15_000);
    return () => { active = false; clearInterval(interval); };
  }, []);

  useEffect(() => {
    if (!open) return;
    first.current?.focus();
    function dismiss(event) {
      if (!section.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener('pointerdown', dismiss);
    return () => document.removeEventListener('pointerdown', dismiss);
  }, [open]);

  async function markAll() {
    try {
      await notificationApi.markAllRead();
      setUnread(0);
      setNotifications(previous => previous.map(item => ({ ...item, Is_Read: true })));
    } catch {
      setUnavailable(true);
    }
  }

  return <div ref={section} className="sm:relative" onKeyDown={event => {
    if (!open || event.key !== 'Escape') return;
    event.stopPropagation();
    setOpen(false);
    trigger.current?.focus();
  }}>
    <button ref={trigger} type="button" data-testid="notifications" aria-label={`Notifications, ${unread} unread`}
      aria-expanded={open} aria-controls={open ? id : undefined} onClick={() => setOpen(!open)}
      className="relative grid size-11 place-items-center rounded-control text-muted hover:bg-surface-muted hover:text-content">
      <Bell aria-hidden className="size-[1.125rem]" />
      {unread > 0 && <span aria-hidden className="absolute right-1 top-1 rounded-full bg-yellow-signal px-1 font-mono text-[.625rem] font-bold text-ink">{unread > 99 ? '99+' : unread}</span>}
    </button>
    {open && <section id={id} aria-label="Notifications" tabIndex={-1} ref={first} className="absolute inset-x-3 top-full z-popover mt-2 rounded-panel border border-edge bg-surface-overlay shadow-overlay sm:left-auto sm:right-0 sm:w-80">
      <div className="flex flex-wrap items-center justify-between gap-1 border-b border-edge px-3 py-2">
        <h2 className="text-sm font-bold">Notifications <span className="font-normal text-muted">({unread} unread)</span></h2>
        {unread > 0 && <Button variant="ghost" size="sm" icon={CheckCheck} onClick={markAll}>Mark all read</Button>}
      </div>
      {unavailable && <p role="status" className="p-3 text-sm text-danger">Notifications are temporarily unavailable.</p>}
      <ul className="max-h-72 divide-y divide-edge overflow-auto">
        {notifications.map(item => <li className={`px-3 py-2.5 text-sm ${item.Is_Read ? 'text-muted' : 'bg-status-accepted-surface text-content'}`} key={item.Notification_ID}>
          {!item.Is_Read && <span className="sr-only">Unread. </span>}{item.Message}
          {item.Created_At && <time dateTime={item.Created_At} className="mt-1 block text-xs text-muted">{new Date(item.Created_At).toLocaleString()}</time>}
        </li>)}
      </ul>
      {!notifications.length && !unavailable && <p className="p-4 text-sm text-muted">No notifications yet.</p>}
    </section>}
  </div>;
}
