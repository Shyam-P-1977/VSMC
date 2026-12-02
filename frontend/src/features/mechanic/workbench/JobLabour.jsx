import { Plus } from 'lucide-react';
import { Button, Input } from '../../../shared/ui';

export function JobLabour({
  selectedJob, labourDesc, setLabourDesc, labourHours, setLabourHours, labourRate, setLabourRate, labourNotes, setLabourNotes, addingLabour, handleAddLabour
}) {
  return (
    <div className="space-y-3">
      <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 block">
        Labour Hours & Technician Notes ({selectedJob.Labour_Entries?.length || 0})
      </span>

      {/* List of labour entries */}
      {selectedJob.Labour_Entries?.length > 0 ? (
        <div className="space-y-2">
          {selectedJob.Labour_Entries.map(l => (
            <div
              key={l.ID}
              className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs space-y-1"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900 dark:text-white">{l.Description}</span>
                <span className="font-mono font-bold">₹{l.Total_Charge.toFixed(2)}</span>
              </div>
              <div className="text-slate-500 font-mono text-[11px]">
                {l.Hours} hrs @ ₹{l.Rate_Per_Hour}/hr
              </div>
              {l.Repair_Notes && (
                <p className="text-slate-600 dark:text-slate-300 italic pt-1 border-t border-slate-100 dark:border-slate-800">
                  {l.Repair_Notes}
                </p>
              )}
            </div>
          ))}
        </div>
      ) : (
        <p className="text-xs text-slate-400 italic">No labour logged yet. At least one entry is mandatory.</p>
      )}

      {/* Add Labour Form */}
      {selectedJob.Status !== 'Completed' && (
        <form onSubmit={handleAddLabour} className="p-3.5 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-850 space-y-3">
          <Input
            label="Labour Task Description"
            placeholder="e.g. Diagnostic scan & brake rotor calibration"
            value={labourDesc}
            onChange={(e) => setLabourDesc(e.target.value)}
            required
          />
          <div className="grid grid-cols-2 gap-2">
            <Input
              label="Hours"
              type="number"
              step="0.5"
              min="0.5"
              value={labourHours}
              onChange={(e) => setLabourHours(e.target.value)}
              required
            />
            <Input
              label="Hourly Rate (₹)"
              type="number"
              value={labourRate}
              onChange={(e) => setLabourRate(e.target.value)}
              required
            />
          </div>
          <Input
            label="Repair Notes / Findings"
            placeholder="Technical observations, torque specs, notes for customer..."
            value={labourNotes}
            onChange={(e) => setLabourNotes(e.target.value)}
          />
          <div className="flex justify-end">
            <Button
              type="submit"
              variant="primary"
              size="sm"
              isLoading={addingLabour}
              icon={Plus}
            >
              Record Labour
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
