import { Button, Modal, Textarea } from '../../../shared/ui';

export function RejectBookingDialog({
  selectedBooking, rejectModalOpen, setRejectModalOpen, rejectReasonCategory, setRejectReasonCategory, rejectReasonText, setRejectReasonText, rejecting, handleConfirmReject, REJECTION_REASONS
}) {
  return (
    <Modal
      isOpen={rejectModalOpen}
      onClose={() => setRejectModalOpen(false)}
      maxWidth="max-w-md"
      title="Decline Appointment Request"
      subtitle="Specify workshop reason to release slot and notify customer"
    >
      {selectedBooking && (
        <form onSubmit={handleConfirmReject} className="space-y-4 text-xs">
          <div className="p-3.5 rounded-panel bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-300">
            <p className="font-semibold">
              Order #{selectedBooking.Request_ID || selectedBooking.id} • {selectedBooking.Customer?.Name || 'Customer'}
            </p>
            <p className="text-xs mt-0.5 text-rose-700 dark:text-rose-400">
              Vehicle: {selectedBooking.Vehicle?.Make} {selectedBooking.Vehicle?.Model} ({selectedBooking.Vehicle?.Registration_Number})
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-1">
              Reason Category
            </label>
            <select
              value={rejectReasonCategory}
              onChange={(e) => {
                setRejectReasonCategory(e.target.value);
                if (e.target.value === 'Parts unavailable') {
                  setRejectReasonText('Required OEM replacement parts are currently out of stock.');
                } else if (e.target.value === 'Fully booked') {
                  setRejectReasonText('Workshop capacity is completely full for this time window.');
                } else if (e.target.value === 'Service not offered') {
                  setRejectReasonText('Requested specialized service is currently not offered at this workshop.');
                }
              }}
              className="w-full px-3 py-2.5 rounded-panel border border-edge bg-white dark:bg-slate-800 text-xs font-semibold text-content"
            >
              {REJECTION_REASONS.map(r => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-1">
              Detailed Reason to Customer (Required, min 10 characters)
            </label>
            <Textarea
              rows={3}
              placeholder="Explain clearly to the customer why this request cannot be fulfilled..."
              value={rejectReasonText}
              onChange={(e) => setRejectReasonText(e.target.value)}
              required
            />
            <span className="text-xs text-slate-400 block text-right mt-1">
              {rejectReasonText.length} characters (min 10)
            </span>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-edge">
            <Button type="button" variant="ghost" onClick={() => setRejectModalOpen(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="danger"
              isLoading={rejecting}
              disabled={rejectReasonText.trim().length < 10}
            >
              Confirm Rejection & Release Slot
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
