import { Badge, Skeleton } from '../../../shared/ui';

export function MechanicsReport({
  loading, reportData
}) {
  return (
    <div className="space-y-6">
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-20 rounded-panel" />)}
        </div>
      ) : (
        <div className="bg-surface-raised rounded-panel border border-edge shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-edge bg-neutral-50/50 dark:bg-neutral-800/40 text-xs font-semibold text-neutral-500 uppercase tracking-wider">
                  <th className="py-3.5 px-4">Technician Name</th>
                  <th className="py-3.5 px-4">Specialization</th>
                  <th className="py-3.5 px-4">Jobs Completed</th>
                  <th className="py-3.5 px-4">Active Jobs</th>
                  <th className="py-3.5 px-4">Total Billed Hours</th>
                  <th className="py-3.5 px-4 text-right">Labour Value Generated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800 text-sm">
                {reportData?.mechanics?.map(m => (
                  <tr key={m.mechanic_id} className="hover:bg-neutral-50/80 dark:hover:bg-neutral-800/40 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-content">
                      {m.name}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-neutral-500">
                      {m.specialization}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-teal-800 dark:text-teal-300">
                      {m.completed_jobs}
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge variant={m.active_jobs > 0 ? 'warning' : 'neutral'}>
                        {m.active_jobs} active
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4 text-xs font-mono">
                      {m.total_hours_logged} hrs
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-bold text-teal-900 dark:text-teal-200">
                      ₹{(m.total_labour_revenue || 0).toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
                {(!reportData?.mechanics || reportData.mechanics.length === 0) && (
                  <tr>
                    <td colSpan="6" className="py-8 text-center text-neutral-400 text-sm">
                      No mechanic performance metrics recorded in this window.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
