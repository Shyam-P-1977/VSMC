import { AlertTriangle, Boxes, ShieldAlert, DollarSign } from 'lucide-react';

export function StockSummary({
  lowStockOnly, setLowStockOnly, kpis
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div className="bg-surface-raised border border-edge rounded-panel p-4 shadow-sm flex items-center gap-4">
        <div className="w-12 h-12 rounded-xl bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800 flex items-center justify-center text-teal-800 dark:text-teal-300">
          <Boxes className="w-6 h-6" />
        </div>
        <div>
          <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">Total Catalog Parts</p>
          <h3 className="text-2xl font-black text-content mt-0.5">{kpis.total}</h3>
        </div>
      </div>

      <div
        onClick={() => setLowStockOnly(prev => !prev)}
        className={`cursor-pointer transition-all bg-surface-raised border rounded-panel p-4 shadow-sm flex items-center gap-4 ${
          lowStockOnly ? 'ring-2 ring-amber-500 border-amber-400' : 'border-edge hover:border-amber-400'
        }`}
      >
        <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 flex items-center justify-center text-amber-700 dark:text-amber-400">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <div>
          <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">Low Stock Warnings</p>
          <h3 className="text-2xl font-black text-amber-700 dark:text-amber-400 mt-0.5">{kpis.low}</h3>
        </div>
      </div>

      <div
        onClick={() => { setLowStockOnly(true); }}
        className="cursor-pointer bg-surface-raised border border-edge rounded-panel p-4 shadow-sm flex items-center gap-4 hover:border-rose-400 transition-all"
      >
        <div className="w-12 h-12 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 flex items-center justify-center text-rose-600 dark:text-rose-400">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <div>
          <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">Out Of Stock</p>
          <h3 className="text-2xl font-black text-rose-600 dark:text-rose-400 mt-0.5">{kpis.out}</h3>
        </div>
      </div>

      <div className="bg-surface-raised border border-edge rounded-panel p-4 shadow-sm flex items-center gap-4">
        <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center text-emerald-700 dark:text-emerald-400">
          <DollarSign className="w-6 h-6" />
        </div>
        <div>
          <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">Total Stock Value</p>
          <h3 className="text-2xl font-black text-content mt-0.5">
            ₹{kpis.stockValue.toLocaleString('en-IN')}
          </h3>
        </div>
      </div>
    </div>
  );
}
