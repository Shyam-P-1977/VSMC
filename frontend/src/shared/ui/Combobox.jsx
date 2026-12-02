import { useId, useState } from 'react';
import { Input } from './Input';

export function Combobox({ label, options = [], value = '', onChange, placeholder = 'Search options', disabled, ...props }) {
  const id = useId();
  const [search, setSearch] = useState(null);
  const [activeIndex, setActiveIndex] = useState(-1);
  const selected = options.find(option => option.value === value);
  const open = search !== null;
  const matches = options.filter(option => !option.disabled && option.label.toLowerCase().includes((search ?? '').toLowerCase()));
  const active = activeIndex >= 0 && activeIndex < matches.length ? activeIndex : -1;
  function choose(option) {
    onChange(option.value);
    setSearch(null);
    setActiveIndex(-1);
  }
  return <div className="relative">
    <Input {...props} label={label} role="combobox" autoComplete="off" aria-autocomplete="list" aria-expanded={open}
      aria-controls={open ? id : undefined} aria-activedescendant={open && active !== -1 ? `${id}-${active}` : undefined}
      value={search ?? selected?.label ?? ''} placeholder={placeholder} disabled={disabled}
      onBlur={() => { setSearch(null); setActiveIndex(-1); }}
      onChange={event => { setSearch(event.target.value); setActiveIndex(-1); }}
      onKeyDown={event => {
        if (event.key === 'Escape' && open) {
          event.preventDefault();
          event.stopPropagation();
          setSearch(null);
          setActiveIndex(-1);
        }
        if (['ArrowDown', 'ArrowUp'].includes(event.key)) {
          event.preventDefault();
          if (!open) setSearch('');
          const next = event.key === 'ArrowDown' ? active + 1 : active < 0 ? matches.length - 1 : active - 1;
          setActiveIndex(Math.max(0, Math.min(matches.length - 1, next)));
        }
        if (event.key === 'Enter' && open && active !== -1) {
          event.preventDefault();
          choose(matches[active]);
        }
      }} />
    {open && <div className="absolute inset-x-0 z-popover mt-1 max-h-56 overflow-auto rounded-panel border border-edge bg-surface-overlay p-1 shadow-overlay">
      <ul id={id} role="listbox" aria-label={label}>
        {matches.map((option, index) => <li id={`${id}-${index}`} key={option.value} role="option" aria-selected={active === index} className={`flex min-h-11 cursor-pointer items-center rounded-control px-3 text-sm hover:bg-surface-muted ${active === index ? 'bg-surface-muted' : ''}`} onPointerDown={event => event.preventDefault()} onClick={() => choose(option)}>{option.label}</li>)}
      </ul>
      {!matches.length && <p role="status" className="px-3 py-2 text-sm text-muted">No matching options</p>}
    </div>}
  </div>;
}
