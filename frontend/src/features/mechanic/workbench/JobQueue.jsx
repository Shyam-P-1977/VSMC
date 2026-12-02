import { Wrench, Clock, CheckCircle2 } from 'lucide-react';
import { Card, StatCard, Button, Badge, StatusBadge, NumberPlate, EmptyState, Skeleton } from '../../../shared/ui';

export function JobQueue({
  jobs, loading, activeTab, setActiveTab, handleOpenJobDrawer, activeJobs, completedJobs, filteredJobs
}) {
  return (
    <div className="space-y-6">
      {/* KPI Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <StatCard
          title="Assigned To Me"
          value={jobs.length}
          subtitle="Total assigned work orders"
          icon={Wrench}
          color="teal"
        />
        <StatCard
          title="Active In-Bay Jobs"
          value={activeJobs.length}
          subtitle="Currently under repair"
          icon={Clock}
          color="yellow"
        />
        <StatCard
          title="Completed Jobs"
          value={completedJobs.length}
          subtitle="Billed & signed off"
          icon={CheckCircle2}
          color="teal"
        />
      </div>

      {/* Status Filter Tabs */}
      <div className="flex items-center flex-wrap gap-2 pb-1">
        {['ALL', 'ACTIVE', 'Assigned', 'In Progress', 'Awaiting Parts', 'Completed'].map((tab) => (
          <button
            key={tab}
            aria-pressed={activeTab === tab} onClick={() => setActiveTab(tab)}
            className={`min-h-11 px-4 py-2 rounded-control text-xs font-semibold whitespace-nowrap transition-colors ${
              activeTab === tab
                ? 'bg-teal-900 text-white dark:bg-yellow-signal dark:text-ink font-bold shadow-sm'
                : 'bg-white dark:bg-slate-800 text-muted border border-edge'
            }`}
          >
            {tab === 'ACTIVE' ? `Active Jobs (${activeJobs.length})` : tab}
          </button>
        ))}
      </div>

      {/* Jobs List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-28 rounded-panel" />)}
        </div>
      ) : filteredJobs.length === 0 ? (
        <EmptyState
          title="No assigned jobs found"
          description="You do not have any active service jobs matching this status tab."
          icon={Wrench}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredJobs.map((job) => (
            <Card
              key={job.Request_ID}
              hoverEffect
              className="p-5 md:p-6 bg-surface-raised border border-edge rounded-panel flex flex-col md:flex-row md:items-center justify-between gap-5 shadow-soft"
            >
              <div className="space-y-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-xs font-bold text-content">
                    Work Order #{job.Request_ID}
                  </span>
                  <StatusBadge status={job.Status} />
                  {job.Urgency === 'Urgent' && (
                    <Badge variant="rose" size="sm">Urgent Priority</Badge>
                  )}
                  <span className="text-xs text-slate-400 font-mono">
                    Slot: {job.Slot?.Date} • {job.Slot?.Start_Time}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <h4 className="text-lg font-bold text-content">
                    {job.Vehicle?.Make} {job.Vehicle?.Model} ({job.Vehicle?.Year})
                  </h4>
                  {job.Vehicle && (
                    <NumberPlate registrationNumber={job.Vehicle.Registration_Number} size="sm" />
                  )}
                </div>

                <div className="text-xs text-muted flex flex-wrap gap-4">
                  <span>Customer: <strong className="text-content">{job.Customer_Name}</strong> ({job.Customer_Phone})</span>
                  <span>Fuel: <strong>{job.Vehicle?.Fuel_Type}</strong></span>
                </div>

                <p className="text-xs text-muted line-clamp-1 italic bg-slate-50 dark:bg-slate-850 p-2 rounded-xl">
                  "{job.Problem_Description || "Routine periodic vehicle service"}"
                </p>
              </div>

              <div className="shrink-0 flex items-center gap-3">
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => handleOpenJobDrawer(job)}
                  icon={Wrench}
                >
                  Open Workbench
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
