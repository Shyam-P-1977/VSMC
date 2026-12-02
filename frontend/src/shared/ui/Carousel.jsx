import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Pause, Play, Quote } from 'lucide-react';
import { IconButton } from './Button';

export function Carousel({ items = [], autoPlayInterval = 0, className = '' }) {
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [engaged, setEngaged] = useState(false);
  const count = items.length;
  const auto = autoPlayInterval > 0 && count > 1 && !reduced;
  useEffect(() => {
    if (!auto || paused || engaged) return;
    const timer = setInterval(() => setIndex(previous => (previous + 1) % count), autoPlayInterval);
    return () => clearInterval(timer);
  }, [auto, paused, engaged, count, autoPlayInterval]);
  const active = count ? index % count : 0;
  const item = items[active];
  if (!item) return null;
  return <section aria-label="Testimonials" aria-roledescription="carousel" className={`ui-panel p-5 ${className}`}
    onPointerEnter={() => setEngaged(true)} onPointerLeave={() => setEngaged(false)} onFocusCapture={() => setEngaged(true)} onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) setEngaged(false); }}>
    <Quote aria-hidden className="mb-3 size-6 text-accent" />
    <figure aria-live={auto && !paused && !engaged ? 'off' : 'polite'}>
      <blockquote className="min-h-20 text-lg font-medium leading-relaxed">“{item.quote || item.content}”</blockquote>
      <figcaption className="mt-4 text-sm font-semibold">{item.author || item.name}<span className="block text-xs font-normal text-muted">{item.vehicle || item.role}</span></figcaption>
    </figure>
    {count > 1 && <div className="mt-4 flex items-center justify-between gap-2 border-t border-edge pt-2"><span className="font-mono text-xs text-muted">{active + 1} / {count}</span><div className="flex gap-1">
      {auto && <IconButton icon={paused ? Play : Pause} label={paused ? 'Play testimonials' : 'Pause testimonials'} onClick={() => setPaused(!paused)} />}
      <IconButton icon={ChevronLeft} label="Previous testimonial" onClick={() => setIndex((active - 1 + count) % count)} />
      <IconButton icon={ChevronRight} label="Next testimonial" onClick={() => setIndex((active + 1) % count)} />
    </div></div>}
  </section>;
}
