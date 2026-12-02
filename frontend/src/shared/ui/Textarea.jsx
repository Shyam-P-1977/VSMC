import { forwardRef } from 'react';
import { Field, useField } from './Field';

export const Textarea = forwardRef(function Textarea({
  label, error, helperText, maxLength, value, className = '', containerClassName, id, rows = 4,
  'aria-describedby': describedBy, ...props
}, ref) {
  const field = useField(id, label, error, helperText, describedBy);
  const count = maxLength && <span className="font-mono text-xs text-subtle">{String(value ?? '').length}/{maxLength}</span>;
  return (
    <Field field={field} label={label} error={error} endLabel={count} className={containerClassName}>
      <textarea {...field.attrs} {...props} ref={ref} rows={rows} maxLength={maxLength} value={value} className={`ui-control py-2.5 ${className}`} />
    </Field>
  );
});
