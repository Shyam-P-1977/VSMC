import { forwardRef } from 'react';
import { Field, useField } from './Field';

export const Input = forwardRef(function Input({
  label, error, helperText, icon: Icon, endIcon: EndIcon, onEndIconClick,
  endIconLabel = 'Toggle input visibility', className = '', containerClassName, id, type = 'text',
  'aria-describedby': describedBy, ...props
}, ref) {
  const field = useField(id, label, error, helperText, describedBy);
  return (
    <Field field={field} label={label} error={error} className={containerClassName}>
      <div className="relative flex items-center">
        {Icon && <Icon aria-hidden className="pointer-events-none absolute left-3 size-4 text-subtle" />}
        <input {...field.attrs} {...props} ref={ref} type={type} className={`ui-control ${Icon ? 'pl-9' : ''} ${EndIcon ? 'pr-12' : ''} ${className}`} />
        {EndIcon && (onEndIconClick
          ? <button type="button" onClick={onEndIconClick} aria-label={endIconLabel} className="absolute right-0 grid size-11 place-items-center rounded-control text-muted hover:text-content"><EndIcon aria-hidden className="size-4" /></button>
          : <EndIcon aria-hidden className="pointer-events-none absolute right-3 size-4 text-subtle" />)}
      </div>
    </Field>
  );
});
