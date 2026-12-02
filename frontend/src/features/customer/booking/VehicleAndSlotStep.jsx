import { Car, Plus, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Card, Button, NumberPlate } from '../../../shared/ui';

export function VehicleAndSlotStep({
  center, vehicles, slots, slotsLoading, selectedVehicleId, setSelectedVehicleId, selectedDate, setSelectedDate, selectedSlotId, setSelectedSlotId, slotCheckResult, setSlotCheckResult, checkingSlot, setShowAddVehicleModal, handleSelectSlot, handleProceedToProblem, selectedSlot
}) {
  return (
    <div className="space-y-6">
      {/* Vehicle Selection */}
      <Card className="p-6 md:p-8 space-y-6 bg-surface-raised">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold font-display uppercase tracking-wide text-content">
              1. Choose Your Vehicle
            </h3>
            <p className="text-xs text-muted mt-1">
              Select a registered vehicle or add one inline
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowAddVehicleModal(true)}
            icon={Plus}
          >
            Add New Vehicle
          </Button>
        </div>

        {vehicles.length === 0 ? (
          <div className="p-8 text-center rounded-panel border-2 border-dashed border-edge">
            <Car className="w-10 h-10 text-slate-400 mx-auto mb-2" />
            <p className="text-sm font-semibold text-muted">
              No vehicles found in your garage profile
            </p>
            <Button
              variant="primary"
              className="mt-3"
              onClick={() => setShowAddVehicleModal(true)}
            >
              Add Vehicle Inline
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {vehicles.map((v) => {
              const isSelected = selectedVehicleId === v.Vehicle_ID;
              return (
                <button type="button" aria-pressed={isSelected}
                  key={v.Vehicle_ID}
                  onClick={() => setSelectedVehicleId(v.Vehicle_ID)}
                  className={`p-4 rounded-panel border-2 cursor-pointer transition-all flex flex-col justify-between ${
                    isSelected
                      ? 'border-yellow-signal bg-yellow-tint/30 dark:bg-yellow-signal/10 shadow-sm'
                      : 'border-edge hover:border-teal-600 bg-surface-raised'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <NumberPlate registrationNumber={v.Registration_Number} size="sm" />
                    {isSelected && (
                      <CheckCircle2 className="w-5 h-5 text-teal-700 dark:text-yellow-signal" />
                    )}
                  </div>
                  <div className="mt-3">
                    <h4 className="font-bold text-sm text-content">
                      {v.Make} {v.Model}
                    </h4>
                    <p className="text-xs text-slate-500">
                      {v.Year} • {v.Fuel_Type}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </Card>

      {/* Date + Slot Selection */}
      <Card className="p-6 md:p-8 space-y-6 bg-surface-raised">
        <div>
          <h3 className="text-xl font-bold font-display uppercase tracking-wide text-content">
            2. Choose Appointment Date & Slot
          </h3>
          <p className="text-xs text-muted mt-1">
            Slots belong to this center ({center?.name}). Real-time availability check is performed on selection.
          </p>
        </div>

        {/* Date Input */}
        <div className="max-w-xs">
          <label htmlFor="appointment-date" className="block text-xs font-bold uppercase tracking-wider text-muted mb-1.5">
            Select Appointment Date
          </label>
          <input id="appointment-date"
            type="date"
            value={selectedDate}
            min={new Date().toISOString().split('T')[0]}
            onChange={(e) => {
              setSelectedDate(e.target.value);
              setSelectedSlotId(null);
              setSlotCheckResult(null);
            }}
            className="w-full px-4 py-2.5 rounded-panel border border-edge bg-white dark:bg-slate-800 text-sm font-semibold text-content focus:ring-2 focus:ring-teal-500 focus:outline-none"
          />
        </div>

        {/* Slots Grid */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-2">
            Available Slots for {selectedDate}
          </label>

          {slotsLoading ? (
            <div className="py-8 text-center text-xs text-slate-400">
              Checking slot calendar...
            </div>
          ) : slots.length === 0 ? (
            <div className="p-6 text-center rounded-panel bg-surface-muted text-xs text-slate-500">
              No time slots configured for this center on {selectedDate}. Please select another date.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {slots.map((s) => {
                const slotId = s.id || s.Slot_ID;
                const isSelected = selectedSlotId === slotId;
                const startTime = s.start_time || s.Start_Time;
                const endTime = s.end_time || s.End_Time;
                const capacity = s.capacity ?? s.Capacity ?? 3;
                const booked = s.booked_count ?? s.Booked_Count ?? 0;
                const left = Math.max(0, capacity - booked);
                const isFull = left === 0;

                return (
                  <button
                    key={slotId}
                    type="button"
                    onClick={() => handleSelectSlot(s)}
                    disabled={checkingSlot}
                    className={`p-3.5 rounded-panel border text-left transition-all relative ${
                      isSelected && slotCheckResult?.available
                        ? 'border-yellow-signal bg-yellow-signal/15 shadow-sm ring-2 ring-yellow-signal'
                        : isFull
                        ? 'border-rose-200 dark:border-rose-950 bg-rose-50/50 dark:bg-rose-950/20 opacity-80'
                        : 'border-edge hover:border-teal-500 bg-white dark:bg-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-bold text-content mb-1">
                      <span>{startTime} - {endTime}</span>
                      {isSelected && slotCheckResult?.available && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      )}
                    </div>
                    <span className={`text-xs font-semibold block ${
                      isFull ? 'text-rose-600 font-bold' : 'text-teal-700 dark:text-yellow-signal'
                    }`}>
                      {isFull ? '● Full' : `${left} left`}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Verified Slot Status Banner */}
        {selectedSlotId && slotCheckResult?.available && (
          <div className="p-4 rounded-panel bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-200 font-semibold">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Slot verified and held: {selectedDate} ({selectedSlot?.start_time || selectedSlot?.Start_Time} - {selectedSlot?.end_time || selectedSlot?.End_Time})</span>
            </div>
          </div>
        )}

        {/* Proceed Action */}
        <div className="flex items-center justify-end pt-4 border-t border-edge">
          <Button
            variant="primary"
            size="lg"
            disabled={!selectedVehicleId || !selectedSlotId || !slotCheckResult?.available}
            onClick={handleProceedToProblem}
            icon={ArrowRight}
          >
            Continue to Problem Description
          </Button>
        </div>
      </Card>
    </div>
  );
}
