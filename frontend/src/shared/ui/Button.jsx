import { cva } from 'class-variance-authority';
import { Loader2 } from 'lucide-react';

const buttonStyles = cva(
  'inline-flex min-h-11 shrink-0 select-none items-center justify-center rounded-control font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-55',
  {
    variants: {
      variant: {
        primary: 'bg-yellow-signal text-ink hover:bg-yellow-hover',
        teal: 'bg-accent text-on-accent hover:bg-accent/85',
        outline: 'border border-edge-strong bg-surface-raised text-content hover:bg-surface-muted',
        secondary: 'bg-surface-muted text-content hover:bg-surface-muted/65',
        danger: 'bg-danger text-on-danger hover:bg-danger/85',
        ghost: 'text-muted hover:bg-surface-muted hover:text-content',
      },
      size: {
        sm: 'gap-1.5 px-3 text-xs',
        md: 'gap-2 px-4 text-sm',
        lg: 'min-h-12 gap-2.5 px-5 text-base',
        icon: 'h-11 w-11 gap-0 p-0',
      },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  }
);

export function Button({ children, variant, size, isLoading, disabled, icon: Icon, className, type = 'button', ...props }) {
  return (
    <button {...props} type={type} className={buttonStyles({ variant, size, className })} disabled={disabled || isLoading} aria-busy={isLoading || undefined}>
      {isLoading ? <Loader2 aria-hidden className="size-4 shrink-0 animate-spin" /> : Icon && <Icon aria-hidden className="size-4 shrink-0" />}
      {children}
    </button>
  );
}

export function IconButton({ label, icon, variant = 'ghost', ...props }) {
  return <Button {...props} variant={variant} size="icon" icon={icon} aria-label={label} title={label} />;
}
