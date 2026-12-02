import { AttachmentPhoto } from '../../../shared/ui/AttachmentPhoto';
import { Badge } from '../../../shared/ui';
import { requestApi } from '../../../api';

export function JobDiagnosis({
  selectedJob
}) {
  return (
    <div className="p-4 rounded-2xl bg-yellow-tint/20 dark:bg-yellow-signal/5 border border-yellow-signal/30 text-xs space-y-3">
      <div className="flex items-center justify-between">
        <span className="font-bold uppercase text-ink dark:text-yellow-signal tracking-wider text-[10px]">
          Driver Reported Issue
        </span>
        <Badge variant={selectedJob.Urgency === 'Urgent' ? 'rose' : 'teal'} size="sm">
          {selectedJob.Urgency}
        </Badge>
      </div>

      {selectedJob.Problem_Categories?.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {selectedJob.Problem_Categories.map(c => (
            <span key={c} className="px-2 py-0.5 rounded-full bg-yellow-signal text-ink font-bold text-[10px]">
              {c}
            </span>
          ))}
        </div>
      )}

      {selectedJob.Problem_Description && (
        <p className="italic text-slate-700 dark:text-slate-300 bg-white/70 dark:bg-slate-900/60 p-2.5 rounded-xl">
          "{selectedJob.Problem_Description}"
        </p>
      )}

      {selectedJob.Attachments?.length > 0 && (
        <div className="space-y-1.5 pt-2 border-t border-yellow-signal/20">
          <span className="text-[10px] font-bold uppercase text-slate-500">Diagnostic Photos:</span>
          <div className="grid grid-cols-3 gap-2">
            {selectedJob.Attachments.map(att => <AttachmentPhoto key={att.Attachment_ID} requestId={selectedJob.Request_ID} attachment={att} />)}
          </div>
        </div>
      )}
    </div>
  );
}
