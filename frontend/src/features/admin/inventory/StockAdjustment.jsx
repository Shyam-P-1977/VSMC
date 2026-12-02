import { Button, Modal, Input } from '../../../shared/ui';

export function StockAdjustment({
  loading, adjustModalOpen, setAdjustModalOpen, adjustingPart, adjustType, setAdjustType, adjustAmount, setAdjustAmount, adjustReason, setAdjustReason, adjusting, handleAdjustSubmit
}) {
  return (
    <Modal
      isOpen={adjustModalOpen}
      onClose={() => setAdjustModalOpen(false)}
      title="Quick Adjust Stock"
    >
      {adjustingPart && (
        <form onSubmit={handleAdjustSubmit} className="space-y-4">
          <div className="bg-neutral-50 dark:bg-neutral-800/60 p-4 rounded-xl border border-edge">
            <div className="flex justify-between items-start">
              <div>
                <h4 className="font-bold text-content">{adjustingPart.Name || adjustingPart.name}</h4>
                <span className="font-mono text-xs text-teal-800 dark:text-teal-300">
                  SKU: {adjustingPart.sku || adjustingPart.SKU || `ID-${adjustingPart.Part_ID || adjustingPart.id}`}
                </span>
              </div>
              <div className="text-right">
                <span className="text-xs text-neutral-500">Current Stock</span>
                <p className="text-xl font-black text-content">
                  {adjustingPart.Quantity_In_Stock ?? adjustingPart.quantity ?? 0} {adjustingPart.unit || adjustingPart.Unit || 'units'}
                </p>
              </div>
            </div>
          </div>

          {/* Add vs Deduct Toggle */}
          <div className="grid grid-cols-2 gap-2 p-1 bg-surface-muted rounded-xl">
            <button
              type="button"
              onClick={() => setAdjustType('add')}
              className={`py-2 text-xs font-bold rounded-lg transition-all ${
                adjustType === 'add'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-muted hover:text-neutral-900'
              }`}
            >
              + Restock / Add Units
            </button>
            <button
              type="button"
              onClick={() => setAdjustType('deduct')}
              className={`py-2 text-xs font-bold rounded-lg transition-all ${
                adjustType === 'deduct'
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-muted hover:text-neutral-900'
              }`}
            >
              - Deduct Units
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Units to Adjust"
              type="number"
              min="1"
              required
              value={adjustAmount}
              onChange={e => setAdjustAmount(e.target.value)}
              placeholder="10"
            />
            <Input
              label="Reason / Reference Note"
              required
              value={adjustReason}
              onChange={e => setAdjustReason(e.target.value)}
              placeholder="e.g. Supplier invoice PO-9821"
            />
          </div>

          {/* Preview of new total */}
          <div className="p-3 rounded-xl bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 text-xs flex justify-between items-center text-teal-900 dark:text-teal-200 font-semibold">
            <span>Projected New Stock Level:</span>
            <span className="font-mono text-base font-black">
              {Math.max(
                0,
                (adjustingPart.Quantity_In_Stock ?? adjustingPart.quantity ?? 0) +
                (adjustType === 'add' ? Number(adjustAmount || 0) : -Number(adjustAmount || 0))
              )} {adjustingPart.unit || adjustingPart.Unit || 'units'}
            </span>
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-edge">
            <Button type="button" variant="ghost" onClick={() => setAdjustModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={adjusting} className="bg-[#065F5B] text-white">
              Confirm Adjustment
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
