import { Modal } from '../../shared/ui';
import { LocationForm } from '../discovery/LocationForm';
export function LocationModal({ isOpen, onClose, onLocationUpdated }) {
  return <Modal isOpen={isOpen} onClose={onClose} title="Change Location" subtitle="Choose the starting point for your nearby workshop search.">
    <LocationForm submitLabel="Update Location" onSaved={() => { onLocationUpdated?.(); onClose(); }} />
  </Modal>;
}
