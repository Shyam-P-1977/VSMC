import { BarChart3, TrendingUp, Package, CheckCircle2 } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import { Card, StatCard, Badge, Skeleton } from '../../../shared/ui';

export function InventoryReport({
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
              title="Total Stock Asset Valuation"
              value={`₹${(reportData?.summary?.total_asset_value || 0).toLocaleString('en-IN')}`}
              subtitle="Holding cost across all warehouse SKUs"
              icon={Package}
            />
            <StatCard
              title="Cataloged Parts"
              value={reportData?.summary?.total_skus || 0}
              subtitle="Unique component references"
              icon={BarChart3}
            />
            <StatCard
              title="Critical Low-Stock Items"
              value={reportData?.summary?.low_stock_count || 0}
              subtitle="Items below safety threshold"
              icon={TrendingUp}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="p-6">
              <h3 className="font-bold text-content text-base mb-4">
                High Consumption Parts (Units Used in Window)
              </h3>
              <div className="h-72 w-full">
                {reportData?.most_used?.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={reportData.most_used} layout="vertical">
                      <XAxis type="number" stroke="#888888" fontSize={12} />
                      <YAxis dataKey="name" type="category" stroke="#888888" fontSize={11} width={130} />
                      <Tooltip
                        formatter={(val, name, item) => [
                          `${val} ${item?.payload?.unit || 'units'} (${item?.payload?.sku || ''})`,
                          'Used'
                        ]}
                      />
                      <Bar dataKey="quantity" fill="#065F5B" radius={[0, 6, 6, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-sm text-neutral-400">
                    No component consumption records in this period.
                  </div>
                )}
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-content text-base">
                  Attention Required (Low & Out of Stock)
                </h3>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
                  {(reportData?.out_of_stock_parts?.length || 0) + (reportData?.low_stock_parts?.length || 0)} items
                </span>
              </div>

              <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                {reportData?.out_of_stock_parts?.map((p) => (
                  <div key={p.id} className="flex items-center justify-between p-2.5 rounded-xl border border-red-200 dark:border-red-900/50 bg-red-50/40 dark:bg-red-950/20 text-xs">
                    <div className="min-w-0 pr-2">
                      <div className="font-bold text-content truncate">{p.name}</div>
                      <div className="text-xs text-neutral-500 font-mono">{p.sku} • {p.category}</div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className="font-bold text-red-600 font-mono">0 / min {p.min_threshold} {p.unit}</span>
                      <Badge variant="danger">Out of stock</Badge>
                    </div>
                  </div>
                ))}
                {reportData?.low_stock_parts?.map((p) => (
                  <div key={p.id} className="flex items-center justify-between p-2.5 rounded-xl border border-amber-200 dark:border-amber-900/50 bg-amber-50/40 dark:bg-amber-950/20 text-xs">
                    <div className="min-w-0 pr-2">
                      <div className="font-bold text-content truncate">{p.name}</div>
                      <div className="text-xs text-neutral-500 font-mono">{p.sku} • {p.category}</div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className="font-bold text-amber-700 dark:text-amber-400 font-mono">{p.quantity_in_stock} / min {p.min_threshold} {p.unit}</span>
                      <Badge variant="warning">Low stock</Badge>
                    </div>
                  </div>
                ))}
                {(!reportData?.out_of_stock_parts?.length && !reportData?.low_stock_parts?.length) && (
                  <div className="h-56 flex flex-col items-center justify-center text-sm text-neutral-400">
                    <CheckCircle2 className="w-8 h-8 text-emerald-500 mb-2" />
                    <span>All cataloged parts are above safety minimum thresholds.</span>
                  </div>
                )}
              </div>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
