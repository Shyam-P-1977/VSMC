import { useId } from 'react';

export function useField(id, label, error, hint, describedBy) {
  const generated = useId();
  const fieldId = id || (label && typeof label === 'string' ? label.toLowerCase().replace(/\s+/g, '-') : generated);
  const message = error || hint;
  const descriptionId = message ? `${fieldId}-message` : undefined;
  return {
    fieldId,
    message,
    descriptionId,
    attrs: {
      id: fieldId,
      'aria-invalid': error ? true : undefined,
      'aria-describedby': [describedBy, descriptionId].filter(Boolean).join(' ') || undefined,
    },
  };
}

export function Field({ field, label, error, endLabel, className = '', children }) {
  return (
    <div className={`grid min-w-0 gap-1.5 ${className}`}>
      {(label || endLabel) && (
        <div className="flex items-baseline justify-between gap-2">
          {label && <label htmlFor={field.fieldId} className="text-sm font-semibold text-content">{label}</label>}
          {endLabel}
        </div>
      )}
      {children}
      {field.message && <p id={field.descriptionId} className={`text-xs ${error ? 'text-danger' : 'text-muted'}`}>{field.message}</p>}
    </div>
  );
}
