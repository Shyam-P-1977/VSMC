import { Button, Modal, Input } from '../../../shared/ui';

export function PartEditor({
  loading, modalOpen, setModalOpen, editingPartId, formData, setFormData, saving, handleSubmit, CATEGORIES, UNITS
}) {
  return (
    <Modal
      isOpen={modalOpen}
      onClose={() => setModalOpen(false)}
      title={editingPartId ? 'Edit Spare Part' : 'Catalog New Spare Part'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="SKU Code"
            value={formData.sku}
            onChange={e => setFormData({ ...formData, sku: e.target.value.toUpperCase() })}
            placeholder="e.g. ENG-011"
            helperText="Unique component SKU per workshop"
          />
          <Input
            label="Component Name"
            required
            value={formData.name}
            onChange={e => setFormData({ ...formData, name: e.target.value })}
            placeholder="e.g. Synthetic Engine Oil 5W-40"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-muted uppercase tracking-wider">
              Category
            </label>
            <select
              value={formData.category}
              onChange={e => setFormData({ ...formData, category: e.target.value })}
              className="w-full appearance-none rounded-xl border border-edge bg-surface-raised px-4 py-2.5 text-sm text-content focus:outline-none focus:ring-2 focus:ring-teal-700"
            >
              {CATEGORIES.filter(c => c !== 'All').map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-muted uppercase tracking-wider">
              Unit of Measure
            </label>
            <select
              value={formData.unit}
              onChange={e => setFormData({ ...formData, unit: e.target.value })}
              className="w-full appearance-none rounded-xl border border-edge bg-surface-raised px-4 py-2.5 text-sm text-content focus:outline-none focus:ring-2 focus:ring-teal-700"
            >
              {UNITS.map(u => (
                <option key={u.value} value={u.value}>{u.label}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Input
            label="Unit Price (INR ₹)"
            type="number"
            step="0.01"
            min="0"
            required
            value={formData.price}
            onChange={e => setFormData({ ...formData, price: e.target.value })}
            placeholder="650"
          />
          <Input
            label="Quantity In Stock"
            type="number"
            min="0"
            required
            value={formData.quantity}
            onChange={e => setFormData({ ...formData, quantity: e.target.value })}
            placeholder="40"
          />
          <Input
            label="Min Threshold"
            type="number"
            min="0"
            required
            value={formData.min_threshold}
            onChange={e => setFormData({ ...formData, min_threshold: e.target.value })}
            placeholder="10"
            helperText="Triggers low-stock alert"
          />
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t border-edge">
          <Button type="button" variant="ghost" onClick={() => setModalOpen(false)}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" isLoading={saving} className="bg-[#065F5B] hover:bg-[#087772] text-white">
            {editingPartId ? 'Save Changes' : 'Add to Inventory'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
