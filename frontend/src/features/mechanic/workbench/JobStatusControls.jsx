import { Button, Stepper } from '../../../shared/ui';

export function JobStatusControls({
  selectedJob, handleUpdateStatus
}) {
  return (
    <div className="p-4 rounded-panel border border-slate-200 dark:border-slate-850 bg-slate-50 dark:bg-slate-800/40 space-y-3">
      <span className="text-xs font-bold uppercase tracking-wider text-muted block">
        Job progress
      </span>

      <Stepper currentStep={({ Assigned:1, 'In Progress':2, 'Awaiting Parts':2, Completed:3 })[selectedJob.Status] || 1} steps={[{label:'Assigned'},{label:selectedJob.Status === 'Awaiting Parts' ? 'Awaiting parts' : 'In progress'},{label:'Completed'}]} />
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
