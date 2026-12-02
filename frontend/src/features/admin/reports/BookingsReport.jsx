import { BarChart3, TrendingUp, Calendar, CheckCircle2 } from 'lucide-react';
import { ResponsiveContainer, Tooltip, PieChart, Pie, Cell } from 'recharts';
import { Card, StatCard, Badge, StatusBadge, Skeleton, NumberPlate } from '../../../shared/ui';

export function BookingsReport({
  loading, reportData, COLORS
}) {
  return (
    <div className="space-y-6">
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-28 rounded-panel" />)}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <StatCard
              title="Total Bookings"
              value={reportData?.summary?.total_bookings || 0}
              subtitle="In selected period"
              icon={BarChart3}
            />
            <StatCard
              title="Completed Jobs"
              value={reportData?.summary?.completed || 0}
              subtitle="Successfully signed off"
              icon={CheckCircle2}
            />
            <StatCard
              title="Urgent Requests"
              value={reportData?.summary?.urgent || 0}
              subtitle="Priority dispatches"
              icon={TrendingUp}
            />
            <StatCard
              title="Cancellations"
              value={reportData?.summary?.cancelled || 0}
              subtitle="Slot returned to pool"
              icon={Calendar}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="p-6">
              <h3 className="font-bold text-content text-base mb-4">
                Work Orders by Lifecycle Status
              </h3>
              <div className="h-64 w-full">
                {reportData?.status_breakdown?.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={reportData.status_breakdown}
                        dataKey="count"
                        nameKey="status"
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        label={({ status, count }) => `${status}: ${count}`}
                      >
                        {reportData.status_breakdown.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-sm text-neutral-400">
                    No booking status records found.
                  </div>
                )}
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="font-bold text-content text-base mb-4">
                Top Requested Maintenance Services
              </h3>
              <div className="space-y-3">
                {reportData?.top_services?.map((svc, i) => (
                  <div key={svc.name} className="flex items-center justify-between text-sm py-1.5 border-b border-edge">
                    <span className="font-medium text-content">{svc.name}</span>
                    <Badge variant="teal">{svc.count} orders</Badge>
                  </div>
                ))}
                {(!reportData?.top_services || reportData.top_services.length === 0) && (
                  <div className="text-sm text-neutral-400 text-center py-8">
                    No service item records available.
                  </div>
                )}
              </div>
            </Card>
          </div>

          {/* Appointments & Customer Details Table */}
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-content text-base">
                  Workshop Appointments & Customer Details
                </h3>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Customer appointments booked exclusively at this service center
                </p>
              </div>
              <Badge variant="teal">{reportData?.bookings?.length || 0} Bookings</Badge>
            </div>

            {reportData?.bookings?.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-edge text-neutral-400 font-semibold uppercase">
                      <th className="py-2.5 px-3">Order ID</th>
                      <th className="py-2.5 px-3">Customer Details</th>
                      <th className="py-2.5 px-3">Vehicle</th>
                      <th className="py-2.5 px-3">Appointment / Slot</th>
                      <th className="py-2.5 px-3">Problem / Service</th>
                      <th className="py-2.5 px-3">Mechanic</th>
                      <th className="py-2.5 px-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
                    {reportData.bookings.map(req => (
                      <tr key={req.Request_ID} className="hover:bg-neutral-50 dark:hover:bg-neutral-800/40">
                        <td className="py-2.5 px-3 font-mono font-bold text-teal-800 dark:text-teal-300">
                          #{req.Request_ID}
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="font-bold text-content">
                            {req.Customer_Name || req.Customer?.Name || 'Unknown Customer'}
                          </div>
                          <div className="text-xs text-neutral-500 font-mono">
                            {req.Customer_Phone || req.Customer?.Contact || req.Customer_Email || ''}
                          </div>
                        </td>
                        <td className="py-2.5 px-3">
                          {req.Vehicle ? (
                            <div className="flex flex-col gap-1">
                              <NumberPlate plate={req.Vehicle.Registration_Number} />
                              <span className="text-xs text-neutral-500">
                                {req.Vehicle.Make} {req.Vehicle.Model}
                              </span>
                            </div>
                          ) : (
                            <span className="text-neutral-400">N/A</span>
                          )}
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="font-medium text-content">
                            {req.Slot?.Date || (req.Created_At ? req.Created_At.slice(0, 10) : 'N/A')}
                          </div>
                          {req.Slot?.Start_Time && (
                            <div className="text-xs text-neutral-500 font-mono">
                              {req.Slot.Start_Time} - {req.Slot.End_Time}
                            </div>
                          )}
                        </td>
                        <td className="py-2.5 px-3 max-w-xs">
                          <div className="truncate text-content font-medium">
                            {req.Problem_Description || req.Services?.[0]?.Name || 'General Service'}
                          </div>
                          {req.Urgency && req.Urgency !== 'Routine' && (
                            <Badge variant={req.Urgency === 'Urgent' ? 'danger' : 'warning'} className="mt-1 text-xs">
                              {req.Urgency}
                            </Badge>
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-muted">
                          {req.Mechanic?.user?.Name || req.Mechanic?.Name || 'Unassigned'}
                        </td>
                        <td className="py-2.5 px-3">
                          <StatusBadge status={req.Status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="py-8 text-center text-sm text-neutral-400">
                No customer appointments recorded at this workshop in selected window.
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  );
}
