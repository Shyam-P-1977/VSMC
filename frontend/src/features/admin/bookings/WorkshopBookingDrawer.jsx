import { UserPlus, Check, X, Phone } from 'lucide-react';
import { Button, Badge, StatusBadge, Drawer } from '../../../shared/ui';

export function WorkshopBookingDrawer({
  selectedBooking, detailDrawerOpen, setDetailDrawerOpen, handleAcceptBooking, handleOpenRejectModal, handleOpenAssignDrawer
}) {
  return (
    <Drawer
      isOpen={detailDrawerOpen}
      onClose={() => setDetailDrawerOpen(false)}
      title={selectedBooking ? `Work Order #${selectedBooking.Request_ID || selectedBooking.id}` : "Order Inspection"}
      subtitle="Complete details and customer diagnostic notes"
    >
      {selectedBooking && (
        <div className="space-y-6 text-xs">
          {/* Status & Urgency */}
          <div className="flex items-center justify-between p-3.5 rounded-panel bg-surface-muted border border-edge">
            <div className="flex items-center gap-2">
              <StatusBadge status={selectedBooking.Status} />
              {selectedBooking.Urgency === 'Urgent' && (
                <Badge variant="rose" size="sm">Urgent</Badge>
              )}
            </div>
            <span className="font-mono text-slate-400">
              {selectedBooking.Created_At ? new Date(selectedBooking.Created_At).toLocaleString() : ''}
            </span>
          </div>

          {/* Customer & Vehicle */}
          <div className="grid grid-cols-2 gap-3 p-3.5 rounded-panel bg-surface-muted border border-edge">
            <div>
              <span className="text-xs font-bold uppercase text-slate-400 block">Customer</span>
              <p className="font-bold text-content mt-0.5">
                {selectedBooking.Customer?.Name || selectedBooking.customer?.name}
              </p>
              <p className="text-slate-500">{selectedBooking.Customer?.Phone || selectedBooking.Customer?.Email}</p>
            </div>
            <div>
              <span className="text-xs font-bold uppercase text-slate-400 block">Vehicle</span>
              <p className="font-bold text-content mt-0.5">
                {selectedBooking.Vehicle?.Make} {selectedBooking.Vehicle?.Model}
              </p>
              <p className="font-mono text-slate-500">{selectedBooking.Vehicle?.Registration_Number}</p>
            </div>
          </div>

          {/* Appointment Slot */}
          <div className="p-3.5 rounded-panel bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800">
            <span className="text-xs font-bold uppercase text-teal-800 dark:text-yellow-signal block">
              Appointment Slot
            </span>
            <p className="font-bold text-content mt-0.5">
              {selectedBooking.Slot?.Date || selectedBooking.slot?.Date} ({selectedBooking.Slot?.Start_Time || selectedBooking.slot?.start_time} - {selectedBooking.Slot?.End_Time || selectedBooking.slot?.end_time})
            </p>
          </div>

          {/* Problem Description */}
          <div className="p-3.5 rounded-panel bg-yellow-tint/20 dark:bg-yellow-signal/5 border border-yellow-signal/30 space-y-2">
            <span className="text-xs uppercase font-bold text-slate-400 block">Customer Diagnostic Details</span>
            {selectedBooking.Problem_Categories?.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {selectedBooking.Problem_Categories.map(c => (
                  <Badge key={c} variant="teal">{c}</Badge>
                ))}
              </div>
            )}
            {selectedBooking.Problem_Description && (
              <p className="italic text-muted">
                "{selectedBooking.Problem_Description}"
              </p>
            )}
          </div>

          {/* Assigned Mechanic if present */}
          {selectedBooking.Mechanic && (
            <div className="p-3.5 rounded-panel bg-surface-muted border border-edge flex items-center justify-between">
              <div>
                <span className="text-xs uppercase font-bold text-slate-400 block">Assigned Technician</span>
                <p className="font-bold text-content mt-0.5">{selectedBooking.Mechanic.Name}</p>
                <p className="text-slate-500">{selectedBooking.Mechanic.Specialization} • {selectedBooking.Mechanic.Phone}</p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleOpenAssignDrawer(selectedBooking)}
              >
                Reassign
              </Button>
            </div>
          )}

          {/* Actions */}
          <div className="pt-4 border-t border-edge flex items-center justify-between">
            {selectedBooking.Status === 'Pending Approval' ? (
              <div className="flex gap-2 w-full">
                <Button
                  variant="primary"
                  className="flex-1"
                  onClick={() => handleAcceptBooking(selectedBooking)}
                  icon={Check}
                >
                  Accept Appointment
                </Button>
                <Button
                  variant="outline"
                  className="text-rose-600 border-rose-200 hover:bg-rose-50 flex-1"
                  onClick={() => handleOpenRejectModal(selectedBooking)}
                  icon={X}
                >
                  Reject with Reason
                </Button>
              </div>
            ) : selectedBooking.Status === 'Accepted' ? (
              <Button
                variant="primary"
                className="w-full"
                onClick={() => handleOpenAssignDrawer(selectedBooking)}
                icon={UserPlus}
              >
                Dispatch Mechanic
              </Button>
            ) : (
              <Button variant="ghost" onClick={() => setDetailDrawerOpen(false)} className="w-full">
                Close Inspection
              </Button>
            )}
          </div>
        </div>
      )}
    </Drawer>
  );
}
