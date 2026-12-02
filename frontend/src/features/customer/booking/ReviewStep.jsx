import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { Card, Button, Badge } from '../../../shared/ui';

export function ReviewStep({
  center, setStep, selectedDate, selectedProblemChips, problemDescription, urgency, problemPhotos, submitting, handleConfirmBooking, selectedVehicle, selectedServicesObjects, selectedSlot, estimatedMin, estimatedMax, PROBLEM_CHIPS
}) {
  return (
    <div className="space-y-6">
      <Card className="p-6 md:p-8 space-y-6 bg-surface-raised">
        <div>
          <h3 className="text-xl font-bold font-display uppercase tracking-wide text-content">
            Review Appointment Request
          </h3>
          <p className="text-xs text-muted mt-1">
            Please verify all details before submitting. Your request will be created with status "Pending Approval" and your slot will be held.
          </p>
        </div>

        {/* Summary Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Center & Location */}
          <div className="p-4 rounded-panel bg-slate-50 dark:bg-slate-800/60 border border-edge space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Workshop & Location
            </span>
            <h4 className="font-bold text-sm text-content">{center?.name}</h4>
            <p className="text-xs text-slate-500">{center?.address}</p>
            <p className="text-xs text-slate-500">{center?.phone} • {center?.working_hours}</p>
          </div>

          {/* Vehicle & Slot */}
          <div className="p-4 rounded-panel bg-slate-50 dark:bg-slate-800/60 border border-edge space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Vehicle & Slot
            </span>
            <h4 className="font-bold text-sm text-content">
              {selectedVehicle?.Make} {selectedVehicle?.Model} ({selectedVehicle?.Registration_Number})
            </h4>
            <p className="text-xs text-slate-500">Date: {selectedDate}</p>
            <p className="text-xs text-slate-500">
              Time Window: {selectedSlot?.start_time || selectedSlot?.Start_Time} - {selectedSlot?.end_time || selectedSlot?.End_Time}
            </p>
          </div>
        </div>

        {/* Selected Services & Problem Issues */}
        <div className="p-4 rounded-panel bg-slate-50 dark:bg-slate-800/60 border border-edge space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Services & Problem Scope
          </span>

          {selectedServicesObjects.length > 0 && (
            <div className="space-y-1.5">
              <span className="text-xs font-semibold text-muted">Selected Services:</span>
              {selectedServicesObjects.map((s) => (
                <div key={s.service_id} className="flex items-center justify-between text-xs py-1 border-b border-slate-200/50 dark:border-slate-700/50">
                  <span>{s.name}</span>
                  <span className="font-bold">₹{s.price}</span>
                </div>
              ))}
            </div>
          )}

          {selectedProblemChips.length > 0 && (
            <div>
              <span className="text-xs font-semibold text-muted block mb-1">Reported Symptoms:</span>
              <div className="flex flex-wrap gap-1.5">
                {selectedProblemChips.map(id => {
                  const chip = PROBLEM_CHIPS.find(c => c.id === id);
                  return (
                    <Badge key={id} variant="teal">
                      {chip ? chip.label : id}
                    </Badge>
                  );
                })}
              </div>
            </div>
          )}

          {problemDescription && (
            <div className="text-xs text-muted pt-1">
              <span className="font-semibold block text-muted">Customer Description:</span>
              <p className="italic bg-surface-raised p-2.5 rounded-xl border border-edge mt-1">
                "{problemDescription}"
              </p>
            </div>
          )}

          <div className="flex items-center justify-between text-xs pt-2">
            <span className="text-slate-500">Urgency: <strong className="text-content">{urgency}</strong></span>
            <span className="text-slate-500">Photos attached: <strong className="text-content">{problemPhotos.length}</strong></span>
          </div>

          {/* Attached Photo Previews */}
          {problemPhotos.length > 0 && (
            <div className="pt-3 border-t border-edge">
              <span className="text-xs font-semibold text-muted uppercase tracking-wider block mb-2">
                Uploaded Photo Previews ({problemPhotos.length}):
              </span>
              <div className="grid grid-cols-3 gap-3">
                {problemPhotos.map((photo, pIdx) => {
                  const previewUrl = typeof photo === 'string' ? photo : URL.createObjectURL(photo);
                  return (
                    <div
                      key={pIdx}
                      className="relative rounded-xl border border-edge overflow-hidden aspect-video bg-surface-muted shadow-2xs"
                    >
                      <img
                        src={previewUrl}
                        alt={photo.name || `Photo ${pIdx + 1}`}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute bottom-0 inset-x-0 bg-slate-950/80 text-white text-[9px] truncate px-2 py-0.5">
                        {photo.name}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Price Estimate */}
        <div className="p-4 rounded-panel bg-yellow-tint/40 dark:bg-yellow-signal/10 border border-yellow-signal/40 flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-content block">
              Estimated Workshop Price Range
            </span>
            <span className="text-xs text-muted">
              Exact invoice calculated after mechanic diagnosis and parts usage
            </span>
          </div>
          <div className="text-right">
            <span className="text-lg font-extrabold text-teal-900 dark:text-yellow-signal">
              ₹{estimatedMin} - ₹{estimatedMax || estimatedMin + 500}
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between pt-6 border-t border-edge">
          <Button variant="outline" onClick={() => setStep(2)} icon={ArrowLeft}>
            Back to Problems
          </Button>
          <Button
            variant="primary"
            size="lg"
            isLoading={submitting}
            onClick={handleConfirmBooking}
            icon={CheckCircle2}
          >
            Send Appointment Request
          </Button>
        </div>
      </Card>
    </div>
  );
}
