import { Button } from '../../../shared/ui';

export function JobStatusControls({
  selectedJob, handleUpdateStatus
}) {
  return (
    <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-850 bg-slate-50 dark:bg-slate-800/40 space-y-3">
      <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 block">
        Legal Status Transitions
      </span>

      <div className="flex flex-wrap gap-2">
        {selectedJob.Status === 'Assigned' && (
          <Button
            variant="teal"
            size="sm"
            onClick={() => handleUpdateStatus('In Progress')}
          >
            ▶ Start Work (Move to In Progress)
          </Button>
        )}

        {selectedJob.Status === 'In Progress' && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleUpdateStatus('Awaiting Parts')}
          >
            ⏸ Mark Awaiting Parts
          </Button>
        )}

        {selectedJob.Status === 'Awaiting Parts' && (
          <Button
            variant="teal"
            size="sm"
            onClick={() => handleUpdateStatus('In Progress')}
          >
            ▶ Resume Work (Move to In Progress)
          </Button>
        )}
      </div>
    </div>
  );
}
