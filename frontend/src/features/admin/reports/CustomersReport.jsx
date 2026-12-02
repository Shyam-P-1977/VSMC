import { Calendar, DollarSign, CheckCircle2, Users, Mail, Phone, Eye, Search, ShieldCheck } from 'lucide-react';
import { Card, StatCard, Button, Badge, Skeleton, NumberPlate } from '../../../shared/ui';

export function CustomersReport({
  loading, reportData, customerSearch, setCustomerSearch, handleOpenCustomerDrawer, filteredCustomers
}) {
  return (
    <div className="space-y-6">
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-28 rounded-panel" />)}
        </div>
      ) : (
        <>
          {/* Isolation Guarantee Banner */}
          <div className="flex items-center gap-3 p-3.5 rounded-panel bg-teal-50/80 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 text-teal-900 dark:text-teal-200 text-xs">
            <ShieldCheck className="w-5 h-5 text-teal-700 dark:text-teal-400 flex-shrink-0" />
            <div>
              <span className="font-bold">Workshop Data Privacy & Customer Isolation: </span>
              Showing exclusively the customers who have booked service appointments at this service center. Customers from other workshops are strictly excluded.
            </div>
          </div>

          {/* KPI Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <StatCard
              title="Workshop Customers"
              value={reportData?.summary?.total_customers || 0}
              subtitle="Booked at this center"
              icon={Users}
            />
            <StatCard
              title="Repeat Clients"
              value={reportData?.summary?.repeat_customers || 0}
              subtitle="2+ visits at this center"
              icon={CheckCircle2}
            />
            <StatCard
              title="Appointments in Window"
              value={reportData?.summary?.total_appointments || 0}
              subtitle="Booked service slots"
              icon={Calendar}
            />
            <StatCard
              title="Revenue Realized"
              value={`₹${(reportData?.summary?.total_revenue || 0).toLocaleString('en-IN')}`}
              subtitle="Paid by workshop clients"
              icon={DollarSign}
            />
          </div>

          {/* Customer Directory Table */}
          <Card className="p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
              <div>
                <h3 className="font-bold text-content text-base">
                  Customer Roster & Appointment Performance
                </h3>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Details of car owners who have scheduled vehicle appointments at this service center
                </p>
              </div>

              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
                <input
                  type="text"
                  placeholder="Search by name, phone, email, plate..."
                  value={customerSearch}
                  onChange={e => setCustomerSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 bg-surface-muted border border-edge rounded-xl text-xs text-content focus:outline-none focus:ring-2 focus:ring-teal-700"
                />
              </div>
            </div>

            {filteredCustomers.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-edge bg-neutral-50/50 dark:bg-neutral-800/40 text-neutral-500 font-semibold uppercase tracking-wider">
                      <th className="py-3 px-3">Customer Name</th>
                      <th className="py-3 px-3">Contact Details</th>
                      <th className="py-3 px-3">Serviced Vehicles</th>
                      <th className="py-3 px-3 text-center">Window Visits</th>
                      <th className="py-3 px-3 text-center">Lifetime Visits</th>
                      <th className="py-3 px-3 text-right">Total Spend (INR)</th>
                      <th className="py-3 px-3">Last Appointment</th>
                      <th className="py-3 px-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
                    {filteredCustomers.map(cust => (
                      <tr key={cust.customer_id} className="hover:bg-neutral-50/80 dark:hover:bg-neutral-800/40 transition-colors">
                        <td className="py-3.5 px-3">
                          <div className="font-bold text-content text-sm">
                            {cust.name}
                          </div>
                          <div className="text-xs text-neutral-400 font-mono">
                            UID #{cust.customer_id}
                          </div>
                        </td>
                        <td className="py-3.5 px-3">
                          <div className="flex items-center gap-1.5 text-muted font-medium">
                            <Phone className="w-3.5 h-3.5 text-teal-600" />
                            <a href={`tel:${cust.contact}`} className="hover:underline">{cust.contact || 'N/A'}</a>
                          </div>
                          {cust.email && (
                            <div className="flex items-center gap-1.5 text-neutral-500 mt-0.5">
                              <Mail className="w-3.5 h-3.5 text-neutral-400" />
                              <a href={`mailto:${cust.email}`} className="hover:underline">{cust.email}</a>
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 px-3">
                          <div className="flex flex-wrap gap-1.5 items-center">
                            {cust.vehicles?.length > 0 ? (
                              cust.vehicles.map(v => (
                                <div key={v.Vehicle_ID} className="flex flex-col">
                                  <NumberPlate plate={v.Registration_Number} />
                                  <span className="text-xs text-neutral-500 mt-0.5">
                                    {v.Make} {v.Model}
                                  </span>
                                </div>
                              ))
                            ) : (
                              <span className="text-neutral-400 italic">No vehicles logged</span>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-3 text-center">
                          <Badge variant="teal">{cust.appointments_in_period} booked</Badge>
                        </td>
                        <td className="py-3.5 px-3 text-center font-bold text-content">
                          {cust.total_appointments}
                        </td>
                        <td className="py-3.5 px-3 text-right font-mono font-bold text-teal-900 dark:text-teal-200 text-sm">
                          ₹{(cust.total_spent || 0).toLocaleString('en-IN')}
                        </td>
                        <td className="py-3.5 px-3 text-muted">
                          {cust.last_appointment_date || 'N/A'}
                        </td>
                        <td className="py-3.5 px-3 text-right">
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => handleOpenCustomerDrawer(cust)}
                            className="text-xs py-1 px-2.5 h-auto inline-flex items-center gap-1"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            Appointments ({cust.recent_appointments?.length || 0})
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="py-12 text-center">
                <Users className="w-12 h-12 text-neutral-300 dark:text-neutral-700 mx-auto mb-3" />
                <h4 className="text-base font-bold text-content">
                  No Customer Appointments Found
                </h4>
                <p className="text-xs text-neutral-500 mt-1 max-w-md mx-auto">
                  Only customers who have scheduled appointments at this service center within the selected reporting window are displayed.
                </p>
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  );
}
