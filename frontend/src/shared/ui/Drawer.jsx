import { DialogFrame } from './DialogFrame';

export function Drawer({ isOpen, onClose, title, subtitle, children, width = 'max-w-md', className, testId }) {
  if (!isOpen) return null;
  return <DialogFrame {...{ onClose, title, subtitle, width, className, testId }} side>{children}</DialogFrame>;
}
