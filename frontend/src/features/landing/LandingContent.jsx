import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, BadgeCheck, Car, Clock, ClipboardCheck, MapPin, ReceiptText, ShieldCheck, Truck, Wrench } from 'lucide-react';
import toast from 'react-hot-toast';
import { Accordion, Button, Card, Carousel, EmptyState, Input, Skeleton, Textarea } from '../../shared/ui';
import { contactApi } from '../../api';
import { reveal } from '../../shared/motion/variants';

const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
const steps = [
  { label: 'Choose a workshop', description: 'Find a nearby center and select an appointment that fits your schedule.', icon: MapPin },
  { label: 'Share the symptoms', description: 'Tell the workshop what you’ve noticed and attach photos when they help.', icon: ClipboardCheck },
  { label: 'Follow the repair', description: 'See who’s working on your vehicle and how the job is progressing.', icon: Wrench },
  { label: 'Pay and keep the receipt', description: 'Review the itemized bill and find your receipt in the customer portal.', icon: ReceiptText },
];
const stories = [
  { author: 'An appointment before work', role: 'Illustrative customer story', quote: 'I could choose a morning slot and share the brake noise before I arrived.' },
  { author: 'A clearer repair handover', role: 'Illustrative customer story', quote: 'The booking timeline kept everything together from inspection to final payment.' },
];
const faq = [
  { question: 'How can I track the repair?', answer: 'Open My Bookings to see your appointment status, mechanic assignment, and repair timeline.' },
  { question: 'Can I describe a specific symptom before arrival?', answer: 'Yes. Choose the symptom category, add a description, and upload up to three photos from the booking wizard.' },
  { question: 'Which payment methods are available?', answer: 'The portal offers UPI, card and netbanking checkout. You can also settle directly at the workshop if the option is available.' },
  { question: 'What if a problem feels urgent?', answer: 'Choose Urgent when describing the problem. If the vehicle feels unsafe to drive, stop safely and arrange roadside assistance.' },
];

export function TrustStrip() {
  return <section className="border-y border-edge bg-surface-raised">
    <ul className="mx-auto grid max-w-7xl grid-cols-2 gap-3 px-page-gutter py-4 sm:grid-cols-4">
      {[[ShieldCheck, 'Workshop network'], [Clock, 'Scheduled appointments'], [ClipboardCheck, 'Track repair progress'], [ReceiptText, 'Itemized digital receipts']].map(([Icon, label]) => <li key={label} className="flex min-w-0 items-center gap-2 rounded-control py-2 text-sm font-semibold text-muted"><Icon aria-hidden className="size-4 shrink-0 text-accent" />{label}</li>)}
    </ul>
  </section>;
}

export function HowItWorks() {
  return <section id="how-it-works" className="scroll-mt-24 border-y border-edge bg-surface-base py-16 sm:py-20">
    <div className="mx-auto max-w-7xl px-page-gutter">
      <h2 className="text-title font-bold leading-tight">How it works</h2>
      <ol className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map(({ label, description, icon: Icon }, index) => <motion.li variants={reveal} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.18 }} key={label} className="ui-panel grid content-start gap-3 p-5">
          <span className="flex items-center justify-between gap-3"><Icon aria-hidden className="size-5 text-accent" /><span aria-hidden className="font-mono text-xs text-subtle">0{index + 1}</span></span>
          <h3 className="font-bold">{label}</h3><p className="text-sm leading-6 text-muted">{description}</p>
        </motion.li>)}
      </ol>
    </div>
  </section>;
}

export function ServiceCatalog({ services, loading, error }) {
  const [selected, setSelected] = useState([]);
  const total = services.reduce((sum, item) => selected.includes(item.Service_ID) ? sum + Number(item.Base_Price || 0) : sum, 0);
  return <section id="services" className="scroll-mt-24 bg-surface-raised py-16 sm:py-20">
    <div className="mx-auto max-w-7xl px-page-gutter">
      <h2 className="text-title font-bold">Services and estimates</h2>
      <p className="mb-6 mt-2 text-sm text-muted">Select catalog services to estimate the base cost of your visit.</p>
      {error && <p className="text-sm text-danger" role="status">The service catalog is temporarily unavailable.</p>}
      <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(16rem,1fr)]">
        <ul className="grid gap-2 sm:grid-cols-2" aria-label="Available services" aria-busy={loading}>
          {loading && [0, 1, 2, 3].map(item => <li key={item}><Skeleton className="h-20" /></li>)}
          {!loading && services.map(item => {
            const chosen = selected.includes(item.Service_ID);
            return <li key={item.Service_ID}><button type="button" aria-pressed={chosen} className={`flex min-h-20 w-full items-center justify-between gap-2 rounded-panel border px-4 py-3 text-left ${chosen ? 'border-accent bg-status-accepted-surface' : 'border-edge bg-surface-base hover:border-accent'}`} onClick={() => setSelected(previous => chosen ? previous.filter(id => id !== item.Service_ID) : [...previous, item.Service_ID])}>
              <span className="min-w-0"><span className="block text-sm font-bold">{item.Name}</span>{item.Description && <span className="mt-1 block text-xs leading-5 text-muted">{item.Description}</span>}</span><span className="shrink-0 font-mono text-xs font-semibold">{money.format(item.Base_Price || 0)}</span>
            </button></li>;
          })}
          {!loading && !services.length && !error && <li className="sm:col-span-2"><EmptyState title="No catalog services are currently available" description="" /></li>}
        </ul>
        <Card variant="teal" className="self-start">
          <ReceiptText aria-hidden className="mb-3 size-6 text-yellow-signal" />
          <h3 className="text-lg font-bold">Your estimate</h3>
          <p data-testid="estimate-total" aria-live="polite" className="my-2 font-display text-4xl tabular-nums">{money.format(total)}</p>
          <p className="text-sm leading-6 text-teal-100">Base catalog rates. Your workshop confirms the final price and any parts or labour after inspection.</p>
        </Card>
      </div>
    </div>
  </section>;
}

const WorkshopExplorer = lazy(() => import('../discovery/WorkshopExplorer'));
export function WorkshopLocator({ onBook, onRegister }) {
  const section = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) { setVisible(true); observer.disconnect(); }
    }, { rootMargin: '400px' });
    observer.observe(section.current);
    return () => observer.disconnect();
  }, []);
  return <section ref={section} id="locations" className="scroll-mt-20 border-y border-edge bg-surface-base py-16 sm:py-20">
    <div className="mx-auto max-w-7xl px-page-gutter">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3"><div><h2 className="text-title font-bold">Find a workshop</h2><p className="mt-2 text-sm text-muted">Choose a pin to see the address, get directions or book a visit.</p></div><Button variant="outline" onClick={onRegister}>Register your workshop</Button></div>
      {visible ? <Suspense fallback={<Skeleton className="h-80" />}><WorkshopExplorer onBook={onBook} /></Suspense> : <Skeleton className="h-80" />}
    </div>
  </section>;
}

export function Benefits() {
  return <section id="benefits" className="scroll-mt-24 bg-teal-900 py-14 text-white sm:py-20">
    <div className="mx-auto grid max-w-7xl gap-7 px-page-gutter lg:grid-cols-[.9fr_1.1fr]">
      <h2 className="max-w-sm text-title font-bold leading-tight">Know what’s happening at every step.</h2>
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-3">{[[Car, 'Your digital garage', 'Keep each vehicle and its service history together.'], [BadgeCheck, 'Work you can follow', 'See booking decisions, job progress, and completed work.'], [Truck, 'Pickup and return', 'Ask a participating workshop about doorstep service.']].map(([Icon, label, description]) => <li key={label} className="rounded-panel border border-white/20 bg-white/5 p-4"><Icon aria-hidden className="mb-3 size-5 text-yellow-signal" /><h3 className="mb-1 text-sm font-bold">{label}</h3><p className="text-xs leading-5 text-teal-100">{description}</p></li>)}</ul>
    </div>
  </section>;
}

export function TestimonialsAndFaq() {
  return <section id="faq" className="scroll-mt-24 bg-surface-raised py-16 sm:py-20"><div className="mx-auto grid max-w-7xl gap-8 px-page-gutter lg:grid-cols-2">
    <div><h2 className="mb-4 text-title font-bold">What a visit looks like</h2><Carousel items={stories} autoPlayInterval={0} /></div>
    <div><h2 className="mb-4 text-title font-bold">Frequently asked questions</h2><Accordion items={faq} /></div>
  </div></section>;
}

export function ContactAndAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function send(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true);
    setError('');
    try {
      await contactApi.submit(Object.fromEntries(new FormData(form)));
      form.reset();
      toast.success('Message sent');
    } catch (failure) {
      setError(failure.response?.data?.error || 'The message couldn’t be sent. Please try again.');
    } finally { setBusy(false); }
  }
  return <section className="border-t border-edge bg-surface-base py-14">
    <div className="mx-auto grid max-w-7xl gap-5 px-page-gutter lg:grid-cols-2">
      <Card variant="teal" className="grid content-center justify-items-start gap-4 p-6 sm:p-9"><h2 className="font-display text-4xl uppercase sm:text-5xl">Ready for your next service?</h2><p className="max-w-sm text-sm leading-6 text-teal-100">Find a nearby workshop and book a time that works for you.</p><Link to="/login?tab=customer" className="inline-flex min-h-11 items-center gap-2 rounded-control bg-yellow-signal px-4 text-sm font-bold text-ink">Book a Service <ArrowRight aria-hidden className="size-4" /></Link></Card>
      <Card as="section"><h2 className="mb-3 text-xl font-bold">Contact VSCMS</h2><form onSubmit={send} className="grid gap-3 sm:grid-cols-2">
        <Input label="Your name" name="name" autoComplete="name" required /><Input label="Email" name="email" type="email" autoComplete="email" required />
        <Input label="Phone" name="phone" type="tel" autoComplete="tel" required containerClassName="sm:col-span-2" />
        <Textarea label="Message" name="message" rows={3} required containerClassName="sm:col-span-2" />
        {error && <p role="alert" className="text-sm text-danger sm:col-span-2">{error}</p>}
        <Button isLoading={busy} type="submit" variant="teal">Send message</Button>
      </form></Card>
    </div>
  </section>;
}
