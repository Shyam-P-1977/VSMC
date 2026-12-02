import { AttachmentPhoto } from '../../../shared/ui/AttachmentPhoto';
import { FileText, CheckCircle2, AlertCircle, Phone, ExternalLink, CreditCard, Star } from 'lucide-react';
import { Button, Badge, StatusBadge, Timeline, Modal, NumberPlate } from '../../../shared/ui';
import { requestApi } from '../../../api';

export function BookingDetails({
  navigate, selectedRequest, detailModalOpen, setDetailModalOpen, setCancelModalOpen, handleOpenPayment, handleOpenReceiptModal
}) {
  return (
    <Modal
      isOpen={detailModalOpen}
      onClose={() => setDetailModalOpen(false)}
      maxWidth="max-w-2xl"
      title={selectedRequest ? `Work Order #${selectedRequest.Request_ID || selectedRequest.id} Details` : "Booking Details"}
      subtitle="Live inspection logs, center responses, and technician details"
    >
      {selectedRequest && (
        <div className="space-y-6 max-h-[75vh] overflow-y-auto pr-1 text-xs">
          {/* Top Status & Vehicle */}
          <div className="p-4 rounded-panel bg-slate-50 dark:bg-slate-800/60 border border-edge flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <StatusBadge status={selectedRequest.Status} />
                {selectedRequest.Urgency === 'Urgent' && (
                  <Badge variant="rose" size="sm">Urgent</Badge>
                )}
              </div>
              <h4 className="text-base font-bold text-content">
                {selectedRequest.Vehicle?.Make} {selectedRequest.Vehicle?.Model} ({selectedRequest.Vehicle?.Year})
              </h4>
            </div>
            {selectedRequest.Vehicle && (
              <NumberPlate registrationNumber={selectedRequest.Vehicle.Registration_Number} size="sm" />
            )}
          </div>

          {/* STEP 6: IF REJECTED -> SHOW RED CARD WITH REASON & REBOOK BUTTONS */}
          {selectedRequest.Status === 'Rejected' && (
            <div className="p-5 rounded-panel bg-rose-50 dark:bg-rose-950/40 border-2 border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200 space-y-3">
              <div className="flex items-center gap-2 font-bold text-sm text-rose-700 dark:text-rose-300">
                <AlertCircle className="w-5 h-5" />
                <span>Appointment Request Declined by Service Center</span>
              </div>
              <div>
                <span className="text-xs font-bold uppercase tracking-wider block text-rose-600 dark:text-rose-400">
                  Reason Stated by Workshop:
                </span>
                <p className="mt-1 font-semibold text-rose-800 dark:text-rose-100 italic bg-surface-raised p-3 rounded-xl border border-rose-200 dark:border-rose-900">
                  "{selectedRequest.Rejection_Reason || selectedRequest.rejection_reason || 'Fully booked during this slot window.'}"
                </p>
                <p className="text-xs text-slate-500 mt-2">
                  Note: Your reserved slot was released automatically and no cancellation penalty applies.
                </p>
              </div>

              {/* Rebook action buttons */}
              <div className="flex flex-col sm:flex-row items-center gap-2 pt-2">
                <Button
                  variant="primary"
                  size="sm"
                  className="w-full sm:w-auto"
                  onClick={() => {
                    setDetailModalOpen(false);
                    const cId = selectedRequest.Center_ID || selectedRequest.center_id;
                    const vId = selectedRequest.Vehicle_ID || selectedRequest.vehicle_id;
                    navigate(`/customer/book?center_id=${cId}&vehicle_id=${vId}`);
                  }}
                >
                  Book Another Slot at this Center
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full sm:w-auto"
                  onClick={() => {
                    setDetailModalOpen(false);
                    navigate('/customer/centers');
                  }}
                >
                  Choose Another Service Center
                </Button>
              </div>
            </div>
          )}

          {/* STEP 6: IF ACCEPTED -> SHOW GREEN CARD */}
          {selectedRequest.Status === 'Accepted' && (
            <div className="p-5 rounded-panel bg-emerald-50 dark:bg-emerald-950/40 border-2 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 space-y-3">
              <div className="flex items-center gap-2 font-bold text-sm text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="w-5 h-5" />
                <span>Your Appointment is Confirmed!</span>
              </div>
              <p className="text-xs text-muted">
                The service center has approved your request and confirmed your time slot.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-xl bg-surface-raised border border-emerald-200 dark:border-emerald-900 text-xs">
                <div>
                  <span className="text-xs uppercase font-bold text-slate-400 block">Date & Time Window</span>
                  <p className="font-semibold text-content mt-0.5">
                    {selectedRequest.Slot?.Date} ({selectedRequest.Slot?.Start_Time} - {selectedRequest.Slot?.End_Time})
                  </p>
                </div>
                <div>
                  <span className="text-xs uppercase font-bold text-slate-400 block">Workshop Location</span>
                  <p className="font-semibold text-content mt-0.5">
                    {selectedRequest.Center?.name || selectedRequest.center?.name}
                  </p>
                  <p className="text-xs text-slate-500">
                    {selectedRequest.Center?.address || selectedRequest.center?.address}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="text-xs text-slate-500">
                  Phone: <strong>{selectedRequest.Center?.phone || '9876543210'}</strong>
                </span>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    (selectedRequest.Center?.name || '') + ' ' + (selectedRequest.Center?.address || '')
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-teal-700 dark:text-yellow-signal font-bold hover:underline"
                >
                  <span>Get Directions</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          )}

          {/* STEP 6: YOUR MECHANIC CARD (Visible only after assignment) */}
          {selectedRequest.Mechanic && (
            <div className="p-4 rounded-panel bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-teal-800 dark:text-yellow-signal block">
                Your Dedicated Mechanic
              </span>
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-panel bg-teal-900 text-yellow-signal flex items-center justify-center font-bold text-base shadow">
                    {selectedRequest.Mechanic.Name?.charAt(0) || 'M'}
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-content">
                      {selectedRequest.Mechanic.Name}
                    </h4>
                    <p className="text-xs text-teal-700 dark:text-teal-300 font-medium">
                      {selectedRequest.Mechanic.Specialization || 'Master Auto Technician'}
                    </p>
                    <p className="text-xs text-slate-500">
                      {selectedRequest.Mechanic.Experience || '5+ Years Experience'}
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 font-bold text-xs mb-1">
                    <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                    <span>{selectedRequest.Mechanic.Rating || '4.9 ★'}</span>
                  </div>
                  <p className="text-xs text-muted font-mono">
                    Phone: {selectedRequest.Mechanic.Phone || '9876543210'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Center & Slot Details */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-edge">
              <span className="text-xs text-slate-400 uppercase font-bold block">Workshop</span>
              <p className="font-bold text-content mt-0.5">
                {selectedRequest.Center?.name || selectedRequest.center?.name || 'VSCMS Center'}
              </p>
              <p className="text-xs text-slate-500">
                {selectedRequest.Center?.address || selectedRequest.center?.address}
              </p>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-edge">
              <span className="text-xs text-slate-400 uppercase font-bold block">Appointment Window</span>
              <p className="font-mono font-bold text-content mt-0.5">
                {selectedRequest.Slot?.Date || selectedRequest.slot?.Date}
              </p>
              <p className="text-xs text-slate-500 font-mono">
                {selectedRequest.Slot?.Start_Time || selectedRequest.slot?.start_time} - {selectedRequest.Slot?.End_Time || selectedRequest.slot?.end_time}
              </p>
            </div>
          </div>

          {/* Problem Details */}
          <div className="p-4 rounded-panel bg-yellow-tint/20 dark:bg-yellow-signal/5 border border-yellow-signal/30 space-y-2">
            <span className="text-xs uppercase font-bold text-slate-400 block">
              Reported Problem Details
            </span>
            {selectedRequest.Problem_Categories?.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {selectedRequest.Problem_Categories.map(c => (
                  <span key={c} className="px-2.5 py-0.5 rounded-full bg-yellow-signal text-ink font-semibold text-xs">
                    {c}
                  </span>
                ))}
              </div>
            )}
            {selectedRequest.Problem_Description && (
              <p className="italic text-muted">
                "{selectedRequest.Problem_Description}"
              </p>
            )}
          </div>

          {/* Diagnostic Photos */}
          {selectedRequest.Attachments?.length > 0 && (
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-muted block">
                Problem Photos ({selectedRequest.Attachments.length})
              </span>
              <div className="grid grid-cols-3 gap-3">
                {selectedRequest.Attachments.map(att => <AttachmentPhoto key={att.Attachment_ID} requestId={selectedRequest.Request_ID} attachment={att} />)}
              </div>
            </div>
          )}

          {/* STEP 7: COMPLETED JOB -> ITEMIZED INVOICE & PAY ONLINE */}
          {selectedRequest.Status === 'Completed' && selectedRequest.Invoice && (
            <div className="p-4 rounded-panel bg-slate-50 dark:bg-slate-800/80 border border-edge space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-teal-800 dark:text-yellow-signal">
                  Final GST Invoice (#{selectedRequest.Invoice.Invoice_Number})
                </span>
                <StatusBadge status={selectedRequest.Invoice.Status} />
              </div>

              <div className="space-y-1 font-mono text-xs">
                <div className="flex justify-between">
                  <span className="font-sans text-slate-500">Labour:</span>
                  <span>₹{Number(selectedRequest.Invoice.Labour_Charge).toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-sans text-slate-500">Parts Used:</span>
                  <span>₹{Number(selectedRequest.Invoice.Parts_Cost).toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-sans text-slate-500">GST (18%):</span>
                  <span>₹{Number(selectedRequest.Invoice.GST_Amount).toFixed(2)}</span>
                </div>
                <div className="flex justify-between pt-1 border-t border-edge font-bold text-sm">
                  <span className="font-sans">Grand Total:</span>
                  <span className="text-teal-700 dark:text-yellow-signal font-mono">
                    ₹{Number(selectedRequest.Invoice.Total_Amount).toFixed(2)}
                  </span>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                {selectedRequest.Invoice.Status === 'Unpaid' ? (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => handleOpenPayment(selectedRequest)}
                    icon={CreditCard}
                  >
                    Pay Online (₹{Number(selectedRequest.Invoice.Total_Amount).toFixed(2)})
                  </Button>
                ) : (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => handleOpenReceiptModal(selectedRequest)}
                    icon={FileText}
                  >
                    View Payment Receipt
                  </Button>
                )}
              </div>
            </div>
          )}

          {/* Live Milestone Timeline */}
          <div className="space-y-3 pt-2 border-t border-edge">
            <span className="text-xs font-bold uppercase tracking-wider text-muted block">
              Milestone Status Timeline
            </span>
            <Timeline events={selectedRequest.Status_History || []} />
          </div>

          {/* Action Footer */}
          <div className="flex items-center justify-between pt-4 border-t border-edge">
            {['Pending Approval', 'Pending', 'Accepted'].includes(selectedRequest.Status) ? (
              <Button
                variant="danger"
                size="sm"
                onClick={() => setCancelModalOpen(true)}
              >
                Cancel Booking
              </Button>
            ) : <div />}

            <Button
              variant="outline"
              size="sm"
              onClick={() => setDetailModalOpen(false)}
            >
              Close
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
