import { Check } from 'lucide-react';

export function Stepper({ steps = [], currentStep = 1, onStepClick }) {
  return (
    <ol aria-label="Progress" className="flex w-full gap-2 overflow-x-auto py-2">
      {steps.map((step, index) => {
        const number = index + 1;
        const completed = number < currentStep;
        const current = number === currentStep;
        const label = step.title || step.label;
        const contents = <><span aria-hidden className={`grid size-7 shrink-0 place-items-center rounded-full font-mono text-xs ${current ? 'bg-yellow-signal text-ink' : completed ? 'bg-accent text-on-accent' : 'bg-surface-muted text-muted'}`}>{completed ? <Check className="size-4" /> : number}</span><span className={`text-left text-xs font-semibold ${current ? 'text-content' : 'text-muted'}`}>{label}</span></>;
        const classes = 'flex min-h-11 items-center gap-2 rounded-control px-1.5 sm:px-2.5';
        return <li key={step.id || number} aria-current={current ? 'step' : undefined} className="min-w-fit flex-1 border-b-2 border-edge pb-1 last:flex-none">{completed && onStepClick ? <button type="button" className={`${classes} hover:bg-surface-muted`} onClick={() => onStepClick(number)}>{contents}</button> : <span className={classes}>{contents}</span>}</li>;
      })}
    </ol>
  );
}
