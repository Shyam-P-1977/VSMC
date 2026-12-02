import { Car } from 'lucide-react';
import { Badge, StatusBadge, Drawer, NumberPlate } from '../../../shared/ui';

export function CustomerHistoryDrawer({
  selectedCustomerForDrawer, customerDrawerOpen, setCustomerDrawerOpen
}) {
  return (
    <Drawer
      isOpen={customerDrawerOpen}
      onClose={() => setCustomerDrawerOpen(false)}
      title="Customer Appointment History"
    >
      {selectedCustomerForDrawer && (
        <div className="space-y-6">
          {/* Customer Profile Summary */}
          <div className="p-4 rounded-panel bg-neutral-100 dark:bg-neutral-800/80 border border-edge space-y-2">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-bold text-base text-content">
                  {selectedCustomerForDrawer.name}
                </h4>
                <span className="text-xs font-mono text-neutral-500">UID #{selectedCustomerForDrawer.customer_id}</span>
              </div>
              <Badge variant={selectedCustomerForDrawer.is_active ? 'success' : 'danger'}>
                {selectedCustomerForDrawer.is_active ? 'Active Client' : 'Inactive'}
              </Badge>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs text-muted pt-2 border-t border-edge">
              <div>
                <span className="text-neutral-400 block text-xs uppercase font-bold">Phone</span>
                <span className="font-medium text-content">{selectedCustomerForDrawer.contact || 'N/A'}</span>
              </div>
              <div>
                <span className="text-neutral-400 block text-xs uppercase font-bold">Email</span>
                <span className="font-medium text-content">{selectedCustomerForDrawer.email || 'N/A'}</span>
              </div>
              <div>
                <span className="text-neutral-400 block text-xs uppercase font-bold">Workshop Appointments</span>
                <span className="font-bold text-teal-800 dark:text-teal-300">{selectedCustomerForDrawer.total_appointments} visits</span>
              </div>
              <div>
                <span className="text-neutral-400 block text-xs uppercase font-bold">Revenue Realized</span>
                <span className="font-bold font-mono text-teal-800 dark:text-teal-300">₹{(selectedCustomerForDrawer.total_spent || 0).toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>

          {/* Serviced Vehicles */}
          <div>
            <h5 className="font-bold text-xs uppercase tracking-wider text-neutral-500 mb-2">
              Vehicles Serviced at this Workshop
            </h5>
            <div className="flex flex-wrap gap-2">
              {selectedCustomerForDrawer.vehicles?.map(v => (
                <div key={v.Vehicle_ID} className="p-2.5 rounded-xl border border-edge bg-surface-raised flex items-center gap-2 text-xs">
                  <Car className="w-4 h-4 text-teal-700" />
                  <div>
                    <div className="font-bold">{v.Make} {v.Model} ({v.Year})</div>
                    <NumberPlate plate={v.Registration_Number} />
                  </div>
                </div>
              ))}
              {(!selectedCustomerForDrawer.vehicles || selectedCustomerForDrawer.vehicles.length === 0) && (
                <span className="text-xs text-neutral-400">No vehicles on record</span>
              )}
            </div>
          </div>

          {/* Appointments List */}
          <div>
            <h5 className="font-bold text-xs uppercase tracking-wider text-neutral-500 mb-2">
              Workshop Appointments ({selectedCustomerForDrawer.recent_appointments?.length || 0})
            </h5>
            <div className="space-y-3">
              {selectedCustomerForDrawer.recent_appointments?.map(apt => (
                <div key={apt.request_id} className="p-3.5 rounded-panel border border-edge bg-surface-raised shadow-sm space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-teal-800 dark:text-teal-300 font-mono">
                      Work Order #{apt.request_id}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {apt.urgency && apt.urgency !== 'Routine' && (
                        <Badge variant={apt.urgency === 'Urgent' ? 'danger' : 'warning'} className="text-xs">
                          {apt.urgency}
                        </Badge>
                      )}
                      <StatusBadge status={apt.status} />
                    </div>
                  </div>

                  <div className="text-xs text-muted font-medium">
                    {apt.problem}
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs text-neutral-500 pt-2 border-t border-edge">
                    <div>
                      <span className="text-neutral-400">Date:</span> {apt.date}
                    </div>
                    <div>
                      <span className="text-neutral-400">Slot:</span> {apt.slot_time}
                    </div>
                    <div>
                      <span className="text-neutral-400">Vehicle:</span> {apt.vehicle}
                    </div>
                    <div>
                      <span className="text-neutral-400">Technician:</span> {apt.mechanic}
                    </div>
                  </div>

                  {apt.invoice_total !== null && (
                    <div className="flex items-center justify-between pt-2 border-t border-edge text-xs">
                      <span className="text-neutral-500 font-medium">Invoice Total:</span>
                      <span className="font-bold font-mono text-teal-800 dark:text-teal-300">
                        ₹{apt.invoice_total.toLocaleString('en-IN')} ({apt.invoice_status})
                      </span>
                    </div>
                  )}
                </div>
              ))}
              {(!selectedCustomerForDrawer.recent_appointments || selectedCustomerForDrawer.recent_appointments.length === 0) && (
                <div className="text-center py-6 text-xs text-neutral-400">
                  No appointments recorded for this customer in this window.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </Drawer>
  );
}
