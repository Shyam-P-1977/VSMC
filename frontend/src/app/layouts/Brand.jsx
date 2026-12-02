import { Link } from 'react-router-dom';
import { Wrench } from 'lucide-react';

export function Brand({ condensed, className = '', inverse = false }) {
  return <Link to="/" aria-label="VSCMS home" className={`inline-flex min-h-11 min-w-0 items-center gap-2.5 rounded-control ${inverse ? 'text-white' : 'text-content'} ${className}`}>
    <span className="grid size-9 shrink-0 place-items-center rounded-control bg-yellow-signal text-ink"><Wrench aria-hidden className="size-[1.125rem]" /></span>
    {!condensed && <span className="text-lg font-extrabold tracking-[-.07em]">VSCMS<span className={inverse ? 'text-yellow-signal' : 'text-accent'}>.</span></span>}
  </Link>;
}
