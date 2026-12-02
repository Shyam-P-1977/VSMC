import { useId, useLayoutEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { IconButton } from './Button';

export function DialogFrame({ onClose, title, subtitle, children, width, className = '', side, testId }) {
  const dialog = useRef(null);
  const backdropStarted = useRef(false);
  const titleId = useId();
  const descriptionId = useId();
  const closeLabel = side ? 'Close drawer' : 'Close modal';

  useLayoutEffect(() => {
    const element = dialog.current;
    const trigger = document.activeElement;
    element.showModal();
    return () => {
      if (element.open) element.close();
      if (trigger?.isConnected) trigger.focus({ preventScroll: true });
    };
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-label={title ? undefined : side ? 'Details' : 'Dialog'}
      aria-labelledby={title ? titleId : undefined}
      aria-describedby={subtitle ? descriptionId : undefined}
      data-testid={testId}
      onCancel={event => { event.preventDefault(); onClose(); }}
      onPointerDown={event => { backdropStarted.current = event.target === event.currentTarget; }}
      onClick={event => {
        if (backdropStarted.current && event.target === event.currentTarget) onClose();
        backdropStarted.current = false;
      }}
      className={`ui-dialog overflow-hidden p-0 ${side
        ? 'inset-y-0 right-0 ml-auto mr-0 h-dvh max-h-none w-full rounded-none'
        : 'm-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] rounded-overlay'} ${width} ${className}`}
    >
      <div className={`flex min-h-0 flex-col ${side ? 'h-full' : 'max-h-[calc(100dvh-2rem)]'}`}>
        <header className="flex shrink-0 items-start justify-between gap-3 border-b border-edge p-4 sm:px-6">
          <div className="min-w-0 self-center">
            {title && <h2 id={titleId} className="text-lg font-bold text-content">{title}</h2>}
            {subtitle && <p id={descriptionId} className="mt-1 text-sm text-muted">{subtitle}</p>}
          </div>
          <IconButton label={closeLabel} icon={X} onClick={onClose} />
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">{children}</div>
      </div>
    </dialog>
  );
}
