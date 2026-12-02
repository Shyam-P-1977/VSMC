import { forwardRef } from 'react';
import { ChevronDown } from 'lucide-react';
import { Field, useField } from './Field';

export const Select = forwardRef(function Select({
  label, error, helperText, options = [], children, className = '', containerClassName, id,
  'aria-describedby': describedBy, ...props
}, ref) {
  const field = useField(id, label, error, helperText, describedBy);
  return (
    <Field field={field} label={label} error={error} className={containerClassName}>
      <div className="relative">
        <select {...field.attrs} {...props} ref={ref} className={`ui-control appearance-none pr-10 ${className}`}>
          {options.length ? options.map(option => <option key={option.value} value={option.value} disabled={option.disabled}>{option.label}</option>) : children}
        </select>
        <ChevronDown aria-hidden className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-subtle" />
      </div>
    </Field>
  );
});
