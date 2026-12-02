import { Modal } from '../../shared/ui/Modal';
import { WorkshopRegistration } from '../auth/registration/WorkshopRegistration';

export function RegisterCenterModal({ isOpen, onClose }) {
  return <Modal isOpen={isOpen} onClose={onClose} title="Register Your Service Center" subtitle="Create a workshop and get a center code for your team." testId="register-center-modal" maxWidth="max-w-2xl">
    <WorkshopRegistration inline onDone={onClose} />
  </Modal>;
}
