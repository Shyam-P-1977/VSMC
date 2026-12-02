import { useEffect, useRef, useState } from 'react';
import { AlertCircle, Eye, EyeOff, Lock } from 'lucide-react';
import { Input } from '../../shared/ui/Input';

export function PasswordField({ strength, value, label = 'Password', ...props }) {
  const [visible, setVisible] = useState(false);
  const criteria = [value?.length >= 8, value?.length >= 12, /[A-Z]/.test(value || '') && /[a-z]/.test(value || ''), /[\d\W]/.test(value || '')];
  const score = criteria.filter(Boolean).length;
  const strengthLabel = score < 2 ? 'Weak' : score < 4 ? 'Fair' : 'Strong';
  return <div className="grid gap-2">
    <Input {...props} label={label} value={value} type={visible ? 'text' : 'password'} icon={Lock} endIcon={visible ? EyeOff : Eye}
      endIconLabel={visible ? 'Hide password' : 'Show password'} onEndIconClick={() => setVisible(!visible)} />
    {strength && <div className="space-y-1">
      <meter aria-label={`Password strength: ${value ? strengthLabel : 'Not yet entered'}`} className="block h-2 w-full accent-accent" max={4} value={score} />
      <p className="text-xs text-muted">{value ? `Strength: ${strengthLabel}. ` : ''}Use at least 8 characters.</p>
    </div>}
  </div>;
}

export function FormError({ message }) {
  const ref = useRef(null);
  useEffect(() => { if (message && ref.current?.getClientRects().length) ref.current.focus(); }, [message]);
  if (!message) return null;
  return <div ref={ref} role="alert" tabIndex={-1} className="flex items-start gap-2 rounded-control border border-danger/40 bg-status-rejected-surface p-3 text-sm text-status-rejected"><AlertCircle aria-hidden className="mt-0.5 size-4 shrink-0" /><p>{message}</p></div>;
}
