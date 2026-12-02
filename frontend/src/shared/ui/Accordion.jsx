import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export function AccordionItem({ title, children, isOpen, onToggle, id }) {
  const panelId = `${id}-panel`;
  return <div className="ui-panel">
    <h3><button type="button" id={id} onClick={onToggle} aria-expanded={isOpen} aria-controls={panelId} className="flex min-h-12 w-full items-center justify-between gap-3 rounded-control px-4 py-3 text-left text-sm font-semibold"><span>{title}</span><ChevronDown aria-hidden className={`size-4 shrink-0 text-muted transition-transform ${isOpen ? 'rotate-180' : ''}`} /></button></h3>
    <div id={panelId} role="region" aria-labelledby={id} hidden={!isOpen} className="border-t border-edge px-4 py-3 text-sm leading-6 text-muted">{children}</div>
  </div>;
}

export function Accordion({ items = [], allowMultiple = false, className = '' }) {
  const [open, setOpen] = useState([0]);
  return <div className={`grid gap-2 ${className}`}>{items.map((item, index) => <AccordionItem key={item.id ?? index} id={`accordion-item-${item.id ?? index}`} title={item.title || item.question} isOpen={open.includes(index)} onToggle={() => setOpen(previous => previous.includes(index) ? previous.filter(value => value !== index) : allowMultiple ? [...previous, index] : [index])}>{item.content || item.answer}</AccordionItem>)}</div>;
}
