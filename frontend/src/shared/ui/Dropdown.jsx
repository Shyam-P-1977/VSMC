import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';

export function Dropdown({ label, items = [], icon: Icon = ChevronDown, triggerContent, className = '' }) {
  const id = useId();
  const root = useRef(null);
  const trigger = useRef(null);
  const menu = useRef(null);
  const first = useRef('first');
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const options = menu.current.querySelectorAll('[role="menuitem"]:not([disabled])');
    (first.current === 'last' ? options[options.length - 1] : options[0])?.focus();
    function dismiss(event) {
      if (!root.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener('pointerdown', dismiss);
    return () => document.removeEventListener('pointerdown', dismiss);
  }, [open]);

  function close() {
    setOpen(false);
    trigger.current.focus();
  }

  function onMenuKey(event) {
    if (event.key === 'Escape') {
      event.stopPropagation();
      close();
      return;
    }
    if (event.key === 'Tab') {
      close();
      return;
    }
    const elements = [...menu.current.querySelectorAll('[role="menuitem"]:not([disabled])')];
    const position = elements.indexOf(document.activeElement);
    const keys = { ArrowDown: (position + 1) % elements.length, ArrowUp: (position - 1 + elements.length) % elements.length, Home: 0, End: elements.length - 1 };
    if (keys[event.key] === undefined) return;
    event.preventDefault();
    elements[keys[event.key]]?.focus();
  }

  return <div ref={root} className={`relative ${className}`}>
    <button ref={trigger} type="button" aria-label={label} aria-haspopup="menu" aria-expanded={open} aria-controls={open ? id : undefined}
      className="flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-control px-2 text-sm font-semibold text-content hover:bg-surface-muted"
      onClick={() => { first.current = 'first'; setOpen(!open); }}
      onKeyDown={event => {
        if (!['ArrowDown', 'ArrowUp'].includes(event.key)) return;
        event.preventDefault();
        first.current = event.key === 'ArrowUp' ? 'last' : 'first';
        setOpen(true);
      }}>
      {triggerContent || <><span>{label}</span><Icon aria-hidden className="size-4" /></>}
    </button>
    {open && <div ref={menu} id={id} role="menu" aria-label={label} className="absolute right-0 z-popover mt-2 max-h-80 w-52 max-w-[calc(100vw-2rem)] overflow-auto rounded-panel border border-edge bg-surface-overlay p-1 shadow-overlay" onKeyDown={onMenuKey}>
      {items.map(item => {
        const props = { role: 'menuitem', tabIndex: -1, className: 'flex min-h-11 w-full items-center gap-2 rounded-control px-3 text-left text-sm text-content hover:bg-surface-muted focus:bg-surface-muted disabled:opacity-50', onClick: () => { close(); item.onSelect?.(); } };
        return item.to && !item.disabled
          ? <Link key={item.label} to={item.to} {...props}>{item.label}</Link>
          : <button key={item.label} type="button" disabled={item.disabled} {...props}>{item.label}</button>;
      })}
    </div>}
  </div>;
}
