import { cva } from 'class-variance-authority';
import { Badge } from './Badge';

const card = cva('min-w-0 rounded-panel border p-4 sm:p-5', {
  variants: {
    variant: {
      default: 'border-edge bg-surface-raised text-content shadow-panel',
      teal: 'border-teal-800 bg-teal-900 text-white shadow-panel',
      band: 'border-edge bg-surface-muted text-content',
      gradient: 'border-teal-800 bg-gradient-to-br from-teal-900 to-teal-950 text-white shadow-panel',
      yellow: 'border-yellow-signal bg-yellow-tint text-ink',
    },
    hoverEffect: { true: 'transition-shadow hover:shadow-overlay' }
  },
  defaultVariants: { variant: 'default' }
});

export function Card({ children, className, variant, hoverEffect, as: Tag = 'div', ...props }) {
  return <Tag {...props} className={card({ variant, hoverEffect, className })}>{children}</Tag>;
}

export function StatCard({ title, value, subtitle, icon: Icon, trend, trendType = 'positive', color = 'teal', className = '', sparkline, ...props }) {
  const tone = { positive: 'emerald', negative: 'rose', neutral: 'gray' }[trendType];
  return (
    <Card {...props} className={`relative overflow-hidden ${className}`}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-semibold text-muted">{title}</p>
        {Icon && <Badge variant={color}><Icon aria-hidden className="size-4" /></Badge>}
      </div>
      <p className="mt-2 break-words text-3xl font-bold tracking-tight tabular-nums">{value}</p>
      {(subtitle || trend) && (
        <div className="mt-2 flex flex-wrap items-center gap-2">
          {trend && <Badge variant={tone} size="sm">{trend}</Badge>}
          {subtitle && <p className="text-xs text-muted">{subtitle}</p>}
        </div>
      )}
      {sparkline}
    </Card>
  );
}
