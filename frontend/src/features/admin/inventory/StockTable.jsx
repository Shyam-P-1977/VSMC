import { Edit2, Trash2, ArrowUpDown, Sliders } from 'lucide-react';
import { Button, Badge } from '../../../shared/ui';

export function StockTable({
  page, setPage, perPage, sortedParts, totalPages, paginatedParts, handleSort, handleOpenEdit, handleOpenAdjust, handleOpenDelete
}) {
  return (
    <div className="bg-surface-raised rounded-panel border border-edge shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-edge bg-neutral-50/70 dark:bg-neutral-800/40 text-xs font-semibold text-neutral-500 uppercase tracking-wider">
              <th className="py-3.5 px-4 cursor-pointer hover:text-neutral-900 dark:hover:text-white" onClick={() => handleSort('sku')}>
                <div className="flex items-center gap-1.5">
                  SKU
                  <ArrowUpDown className="w-3.5 h-3.5" />
                </div>
              </th>
              <th className="py-3.5 px-4 cursor-pointer hover:text-neutral-900 dark:hover:text-white" onClick={() => handleSort('name')}>
                <div className="flex items-center gap-1.5">
                  Part Name
                  <ArrowUpDown className="w-3.5 h-3.5" />
                </div>
              </th>
              <th className="py-3.5 px-4 cursor-pointer hover:text-neutral-900 dark:hover:text-white" onClick={() => handleSort('category')}>
                <div className="flex items-center gap-1.5">
                  Category
                  <ArrowUpDown className="w-3.5 h-3.5" />
                </div>
              </th>
              <th className="py-3.5 px-3">Unit</th>
              <th className="py-3.5 px-4 cursor-pointer hover:text-neutral-900 dark:hover:text-white text-right" onClick={() => handleSort('price')}>
                <div className="flex items-center justify-end gap-1.5">
                  Price (₹)
                  <ArrowUpDown className="w-3.5 h-3.5" />
                </div>
              </th>
              <th className="py-3.5 px-4 cursor-pointer hover:text-neutral-900 dark:hover:text-white" onClick={() => handleSort('quantity')}>
                <div className="flex items-center gap-1.5">
                  Quantity
                  <ArrowUpDown className="w-3.5 h-3.5" />
                </div>
              </th>
              <th className="py-3.5 px-4">Min Level</th>
              <th className="py-3.5 px-4 min-w-[140px]">Stock Level</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800 text-sm">
            {paginatedParts.map(p => {
              const qty = p.Quantity_In_Stock ?? p.quantity ?? 0;
              const minThresh = p.Min_Threshold ?? p.min_threshold ?? 5;
              const isOutOfStock = qty === 0;
              const isLowStock = !isOutOfStock && qty < minThresh;

              // Compute stock bar visual percentages
              const maxRef = Math.max(qty, minThresh * 2, 20);
              const fillPercent = Math.min(100, Math.round((qty / maxRef) * 100));
              const threshPercent = Math.min(100, Math.round((minThresh / maxRef) * 100));

              return (
                <tr
                  key={p.Part_ID || p.id}
                  className={`hover:bg-neutral-50/80 dark:hover:bg-neutral-800/40 transition-colors ${
                    isOutOfStock ? 'bg-rose-50/20 dark:bg-rose-950/10' : isLowStock ? 'bg-amber-50/20 dark:bg-amber-950/10' : ''
                  }`}
                >
                  {/* SKU */}
                  <td className="py-3.5 px-4">
                    <span className="font-mono text-xs font-bold px-2 py-1 rounded bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 border border-teal-200 dark:border-teal-800">
                      {p.sku || p.SKU || `ID-${p.Part_ID || p.id}`}
                    </span>
                  </td>

                  {/* Part Name */}
                  <td className="py-3.5 px-4 font-semibold text-content">
                    {p.Name || p.name}
                  </td>

                  {/* Category */}
                  <td className="py-3.5 px-4">
                    <span className="text-xs text-muted font-medium">
                      {p.category || p.Category || 'General'}
                    </span>
                  </td>

                  {/* Unit */}
                  <td className="py-3.5 px-3">
                    <span className="text-xs text-neutral-500 font-mono">
                      {p.unit || p.Unit || 'piece'}
                    </span>
                  </td>

                  {/* Price */}
                  <td className="py-3.5 px-4 font-mono font-bold text-content text-right">
                    ₹{Number(p.Price ?? p.price ?? 0).toLocaleString('en-IN')}
                  </td>

                  {/* Quantity */}
                  <td className="py-3.5 px-4 font-bold">
                    <span className={isOutOfStock ? 'text-rose-600' : isLowStock ? 'text-amber-600' : 'text-content'}>
                      {qty}
                    </span>
                  </td>

                  {/* Min Level */}
                  <td className="py-3.5 px-4 text-xs font-mono text-neutral-500">
                    {minThresh}
                  </td>

                  {/* Stock Bar with Threshold Marker */}
                  <td className="py-3.5 px-4">
                    <div className="w-full">
                      <div className="relative h-2 w-full bg-surface-muted rounded-full overflow-visible">
                        {/* Filled bar */}
                        <div
                          style={{ width: `${fillPercent}%` }}
                          className={`h-full rounded-full transition-all duration-300 ${
                            isOutOfStock ? 'bg-rose-500' : isLowStock ? 'bg-amber-500' : 'bg-emerald-500'
                          }`}
                        />
                        {/* Threshold Marker */}
                        <div
                          style={{ left: `${threshPercent}%` }}
                          title={`Min Threshold: ${minThresh}`}
                          className="absolute top-[-3px] bottom-[-3px] w-0.5 bg-neutral-500 dark:bg-neutral-400 z-10"
                        />
                      </div>
                      <div className="flex justify-between text-xs text-neutral-400 mt-1 font-mono">
                        <span>{qty}</span>
                        <span title="Min Level">Thresh: {minThresh}</span>
                      </div>
                    </div>
                  </td>

                  {/* Status Badge */}
                  <td className="py-3.5 px-4">
                    {isOutOfStock ? (
                      <Badge variant="danger">Out of stock</Badge>
                    ) : isLowStock ? (
                      <Badge variant="warning">Low stock</Badge>
                    ) : (
                      <Badge variant="success">In stock</Badge>
                    )}
                  </td>

                  {/* Actions */}
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => handleOpenAdjust(p)}
                        title="Restock or adjust inventory"
                        className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 hover:bg-teal-100 dark:hover:bg-teal-900/60 transition-colors flex items-center gap-1 border border-teal-200 dark:border-teal-800"
                      >
                        <Sliders className="w-3 h-3" />
                        Adjust
                      </button>
                      <button
                        onClick={() => handleOpenEdit(p)}
                        title="Edit component metadata"
                        className="p-1.5 text-neutral-500 hover:text-neutral-800 dark:hover:text-white rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleOpenDelete(p)}
                        title="Remove component"
                        className="p-1.5 text-rose-500 hover:text-rose-700 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination Strip */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between px-4 py-3 border-t border-edge text-xs text-neutral-500">
          <div>
            Showing {((page - 1) * perPage) + 1} to {Math.min(page * perPage, sortedParts.length)} of {sortedParts.length} parts
          </div>
          <div className="flex items-center gap-1">
            <Button
              size="sm"
              variant="ghost"
              disabled={page === 1}
              onClick={() => setPage(p => Math.max(1, p - 1))}
            >
              Previous
            </Button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(pNum => (
              <button
                key={pNum}
                onClick={() => setPage(pNum)}
                className={`w-7 h-7 rounded-lg text-xs font-bold transition-all ${
                  pNum === page
                    ? 'bg-teal-800 text-white'
                    : 'text-muted hover:bg-neutral-100 dark:hover:bg-neutral-800'
                }`}
              >
                {pNum}
              </button>
            ))}
            <Button
              size="sm"
              variant="ghost"
              disabled={page === totalPages}
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
