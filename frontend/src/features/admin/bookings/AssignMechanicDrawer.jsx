import { Button, Drawer } from '../../../shared/ui';

export function AssignMechanicDrawer({
  selectedBooking, assignDrawerOpen, setAssignDrawerOpen, availableMechanics, selectedMechanicId, setSelectedMechanicId, assigning, handleConfirmAssign
}) {
  return (
    <Drawer
      isOpen={assignDrawerOpen}
      onClose={() => setAssignDrawerOpen(false)}
      title="Dispatch Workshop Mechanic"
      subtitle="Assign an active certified technician from your workshop roster"
    >
      {selectedBooking && (
        <div className="space-y-6 text-xs">
          {/* Order Brief */}
          <div className="p-3.5 rounded-panel bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800">
            <span className="text-xs font-bold uppercase text-teal-800 dark:text-yellow-signal block">
              Work Order #{selectedBooking.Request_ID || selectedBooking.id}
            </span>
            <p className="font-bold text-sm text-content mt-0.5">
              {selectedBooking.Vehicle?.Make} {selectedBooking.Vehicle?.Model} ({selectedBooking.Vehicle?.Registration_Number})
            </p>
            <p className="text-muted mt-1">
              Slot: {selectedBooking.Slot?.Date} ({selectedBooking.Slot?.Start_Time} - {selectedBooking.Slot?.End_Time})
            </p>
          </div>

          {/* Mechanics Roster */}
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-muted block mb-2">
              Available Center Technicians ({availableMechanics.length})
            </span>

            {availableMechanics.length === 0 ? (
              <div className="p-6 text-center rounded-panel border border-dashed border-edge text-slate-500">
                No active mechanics found for this center.
              </div>
            ) : (
              <div className="space-y-2.5">
                {availableMechanics.map(m => {
                  const mId = m.id || m.Mechanic_ID;
                  const isSelected = selectedMechanicId === mId;
                  const load = m.current_load ?? m.Current_Load ?? 0;

                  return (
                    <div
                      key={mId}
                      onClick={() => setSelectedMechanicId(mId)}
                      className={`p-3.5 rounded-panel border cursor-pointer transition flex items-center justify-between ${
                        isSelected
                          ? 'border-yellow-signal bg-yellow-signal/15 shadow-sm ring-2 ring-yellow-signal'
                          : 'border-edge hover:border-teal-500 bg-surface-raised'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-panel bg-teal-900 text-yellow-signal font-bold flex items-center justify-center text-sm">
                          {m.name?.charAt(0) || m.Name?.charAt(0) || 'M'}
                        </div>
                        <div>
                          <h5 className="font-bold text-content">
                            {m.name || m.Name}
                          </h5>
                          <p className="text-slate-500 text-xs">
                            {m.specialization || m.Specialization || 'General Technician'} • {m.experience || '5+ yrs'}
                          </p>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="px-2 py-0.5 rounded-full bg-surface-muted text-xs font-semibold text-muted block mb-1">
                          {load} Active Jobs
                        </span>
                        <span className="text-xs font-bold text-teal-700 dark:text-yellow-signal">
                          {isSelected ? '✓ Selected' : 'Choose'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-edge flex items-center justify-end gap-3">
            <Button variant="ghost" onClick={() => setAssignDrawerOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              disabled={!selectedMechanicId}
              isLoading={assigning}
              onClick={handleConfirmAssign}
            >
              Confirm Mechanic Assignment
            </Button>
          </div>
        </div>
      )}
    </Drawer>
  );
}
