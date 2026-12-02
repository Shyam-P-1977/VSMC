import { TrendingUp, DollarSign, CheckCircle2 } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import { Card, StatCard, Badge, Skeleton, NumberPlate } from '../../../shared/ui';

export function RevenueReport({
  loading, reportData
}) {
  return (
    <div className="space-y-6">
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-28 rounded-panel" />)}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <StatCard
              title="Total Revenue Realized"
              value={`₹${(reportData?.summary?.total_revenue || 0).toLocaleString('en-IN')}`}
              subtitle="Collected from settled invoices"
              icon={DollarSign}
            />
            <StatCard
              title="Outstanding Dues"
              value={`₹${(reportData?.summary?.total_unpaid || 0).toLocaleString('en-IN')}`}
              subtitle="Unpaid completed work orders"
              icon={TrendingUp}
            />
            <StatCard
              title="Settled Invoices"
              value={reportData?.summary?.paid_invoices_count || 0}
              subtitle={`Avg ticket: ₹${(reportData?.summary?.average_ticket || 0).toLocaleString('en-IN')}`}
              icon={CheckCircle2}
            />
          </div>

          {/* Chart Card */}
          <Card className="p-6">
            <h3 className="font-bold text-content text-base mb-4">
              Daily Revenue Realization (INR ₹)
            </h3>
            <div className="h-72 w-full">
              {reportData?.daily_trend?.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={reportData.daily_trend}>
                    <XAxis dataKey="date" stroke="#888888" fontSize={12} />
                    <YAxis stroke="#888888" fontSize={12} tickFormatter={val => `₹${val}`} />
                    <Tooltip formatter={val => [`₹${val.toLocaleString('en-IN')}`, 'Revenue']} />
                    <Bar dataKey="amount" fill="#065F5B" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-sm text-neutral-400">
                  No financial revenue records captured within selected date range.
                </div>
              )}
            </div>
          </Card>

          {/* Settled Invoices & Customer Ledger */}
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-content text-base">
                  Settled Invoices & Customer Ledger
                </h3>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Invoices settled by customers who serviced their vehicles at this workshop
                </p>
              </div>
              <Badge variant="teal">{reportData?.invoices?.length || 0} Paid Invoices</Badge>
            </div>

            {reportData?.invoices?.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-edge text-neutral-400 font-semibold uppercase">
                      <th className="py-2.5 px-3">Invoice #</th>
                      <th className="py-2.5 px-3">Date</th>
                      <th className="py-2.5 px-3">Customer</th>
                      <th className="py-2.5 px-3">Vehicle</th>
                      <th className="py-2.5 px-3 text-right">Labour</th>
                      <th className="py-2.5 px-3 text-right">Parts</th>
                      <th className="py-2.5 px-3 text-right">Total Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
                    {reportData.invoices.map(inv => (
                      <tr key={inv.Invoice_ID} className="hover:bg-neutral-50 dark:hover:bg-neutral-800/40">
                        <td className="py-2.5 px-3 font-mono font-bold text-teal-800 dark:text-teal-300">
                          {inv.Invoice_Number}
                        </td>
                        <td className="py-2.5 px-3 text-neutral-500">
                          {inv.Created_At ? inv.Created_At.slice(0, 10) : 'N/A'}
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="font-bold text-content">
                            {inv.Customer_Name || inv.Customer?.Name || 'Unknown Customer'}
                          </div>
                          <div className="text-xs text-neutral-500 font-mono">
                            {inv.Customer_Phone || inv.Customer?.Contact || ''}
                          </div>
                        </td>
                        <td className="py-2.5 px-3">
                          {inv.Vehicle_Plate ? (
                            <NumberPlate plate={inv.Vehicle_Plate} />
                          ) : (
                            <span className="text-neutral-400">N/A</span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono">
                          ₹{(inv.Labour_Charge || 0).toLocaleString('en-IN')}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono">
                          ₹{(inv.Parts_Cost || 0).toLocaleString('en-IN')}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono font-bold text-teal-900 dark:text-teal-200">
                          ₹{(inv.Total_Amount || 0).toLocaleString('en-IN')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="py-8 text-center text-sm text-neutral-400">
                No settled invoice records found for this workshop within selected dates.
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  );
}
