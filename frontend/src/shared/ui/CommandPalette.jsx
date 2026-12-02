import { useEffect, useId, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUpRight, Home, LogOut, Search } from 'lucide-react';
import { Modal } from './Modal';
import { Input } from './Input';

export function CommandPalette({ open = false, onOpenChange, links = [], onLogout }) {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);
  const navigate = useNavigate();
  const id = useId();
  const input = useRef(null);
  const commands = [...links, { label: 'Public site', path: '/', icon: Home }, { label: 'Sign out', run: onLogout, icon: LogOut }];
  const filtered = commands.filter(command => `${command.label} ${command.path || ''}`.toLowerCase().includes(query.trim().toLowerCase()));
  const active = Math.min(selected, filtered.length - 1);

  useEffect(() => {
    function onKey(event) {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 'k') return;
      event.preventDefault();
      onOpenChange(!open);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onOpenChange]);

  useEffect(() => { if (open) input.current?.focus(); }, [open]);

  function choose(command) {
    if (!command) return;
    onOpenChange(false);
    setQuery('');
    setSelected(0);
    if (command.run) command.run();
    else if (command.path) navigate(command.path);
  }

  const close = () => { onOpenChange(false); setQuery(''); setSelected(0); };

  return <Modal isOpen={open} onClose={close} title="Search workspace" testId="command-palette" maxWidth="max-w-lg">
    <Input ref={input} aria-label="Find a page or action" role="combobox" aria-expanded={open} aria-controls={id} aria-autocomplete="list"
      aria-activedescendant={active >= 0 ? `${id}-${active}` : undefined} icon={Search} placeholder="Find a page or action…" value={query}
      onChange={event => { setQuery(event.target.value); setSelected(0); }}
      onKeyDown={event => {
        if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key) && filtered.length) {
          event.preventDefault();
          const next = { ArrowDown: (active + 1) % filtered.length, ArrowUp: (active - 1 + filtered.length) % filtered.length, Home: 0, End: filtered.length - 1 }[event.key];
          setSelected(next);
          document.getElementById(`${id}-${next}`)?.scrollIntoView({ block: 'nearest' });
        }
        if (event.key === 'Enter') { event.preventDefault(); choose(filtered[active]); }
      }} />
    <ul id={id} role="listbox" aria-label="Available pages and actions" className="mt-3 max-h-64 overflow-auto">
      {filtered.map(({ icon: Icon, label }, index) => <li key={label} role="option" id={`${id}-${index}`} aria-selected={index === active}
        onPointerDown={event => event.preventDefault()} onClick={() => choose(filtered[index])}
        className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-control px-3 text-sm ${index === active ? 'bg-surface-muted text-content' : 'text-muted hover:bg-surface-muted'}`}>
        <Icon aria-hidden className="size-4 text-accent" /><span className="flex-1">{label}</span><ArrowUpRight aria-hidden className="size-4" />
      </li>)}
    </ul>
    {!filtered.length && <p className="py-5 text-sm text-muted" role="status">No matching pages or actions.</p>}
  </Modal>;
}
