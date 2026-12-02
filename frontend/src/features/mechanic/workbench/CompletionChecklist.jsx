import { CheckCircle2, Check } from 'lucide-react';
import { Button } from '../../../shared/ui';

export function CompletionChecklist({
  selectedJob, noPartsUsed, setNoPartsUsed, completing, handleCompleteJob
}) {
  const hasLabour = Boolean(selectedJob.Labour_Entries?.length);
  const hasParts = Boolean(selectedJob.Parts_Used?.length || noPartsUsed);
  return (
    <div className="p-5 rounded-panel bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 space-y-4">
      <div className="flex items-start gap-3">
        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
        <div>
          <h5 className="text-sm font-bold text-emerald-900 dark:text-emerald-100">
            Sign Off & Complete Service Request
          </h5>
          <p className="text-xs text-emerald-700 dark:text-emerald-300 leading-relaxed mt-0.5">
            Completing the job automatically calculates total labour, spare parts, and 18% GST to generate an itemized invoice for the customer.
          </p>
        </div>
      </div>

      <ul className="grid gap-1 text-sm" aria-label="Completion checklist">
        <li>{hasLabour ? '? Labour recorded' : '? Record labour before sign-off'}</li>
        <li>{hasParts ? '? Parts accounted for' : '? Log parts or confirm none used'}</li>
      </ul>
      {(!selectedJob.Parts_Used || selectedJob.Parts_Used.length === 0) && (
        <label className="flex items-center gap-2 text-xs font-semibold text-emerald-800 dark:text-emerald-200 cursor-pointer p-2 rounded-xl bg-white/60 dark:bg-slate-900/60">
          <input
            type="checkbox"
            checked={noPartsUsed}
            onChange={(e) => setNoPartsUsed(e.target.checked)}
            className="w-4 h-4 text-emerald-600 rounded"
          />
          <span>Explicitly confirm: "No spare parts were used for this job"</span>
        </label>
      )}

      <Button
        variant="primary"
        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
        size="lg"
        disabled={!hasLabour || !hasParts} isLoading={completing}
        onClick={handleCompleteJob}
        icon={Check}
      >
        Mark Completed & Generate Invoice
      </Button>
    </div>
  );
}
