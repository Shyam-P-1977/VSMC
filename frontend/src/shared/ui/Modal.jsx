import { Button } from './Button';
import { DialogFrame } from './DialogFrame';

export function Modal({ isOpen, onClose, title, subtitle, children, maxWidth = 'max-w-xl', className, testId }) {
  if (!isOpen) return null;
  return <DialogFrame {...{ onClose, title, subtitle, className, testId }} width={maxWidth}>{children}</DialogFrame>;
}

export function ConfirmModal({
  isOpen, onClose, onConfirm, title = 'Are you sure?', message = 'This action cannot be undone.',
  confirmText = 'Confirm', cancelText = 'Cancel', isDanger = false, isLoading = false, testId,
}) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidth="max-w-md" title={title} testId={testId}>
      <p className="mb-6 text-sm text-muted">{message}</p>
      <div className="flex flex-wrap justify-end gap-2">
        <Button variant="outline" onClick={onClose} disabled={isLoading}>{cancelText}</Button>
        <Button variant={isDanger ? 'danger' : 'primary'} onClick={onConfirm} isLoading={isLoading}>{isLoading ? 'Processing...' : confirmText}</Button>
      </div>
    </Modal>
  );
}
