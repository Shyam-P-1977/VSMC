import { Modal } from '../../../shared/ui';
import { X } from 'lucide-react';
import { Button, Input } from '../../../shared/ui';

export function AddVehicleForm({
  setShowAddVehicleModal, newVehicle, setNewVehicle, addingVehicle, handleAddInlineVehicle
}) {
  return (
    <Modal isOpen onClose={() => setShowAddVehicleModal(false)} title="Add a vehicle">
      <div className="space-y-3">
        <button
          onClick={() => setShowAddVehicleModal(false)}
          className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
        >
          <X className="w-5 h-5" />
        </button>

        <h3 className="text-xl font-bold text-content mb-1">
          Register New Vehicle
        </h3>
        <p className="text-xs text-muted mb-5">
          Add your vehicle details inline without losing your booking progress
        </p>

        <form onSubmit={handleAddInlineVehicle} className="space-y-4">
          <Input
            label="Registration Number Plate"
            placeholder="e.g. MH 12 AB 1234"
            value={newVehicle.registration_number}
            onChange={(e) => setNewVehicle({ ...newVehicle, registration_number: e.target.value })}
            required
          />

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Make (Brand)"
              placeholder="e.g. Honda"
              value={newVehicle.make}
              onChange={(e) => setNewVehicle({ ...newVehicle, make: e.target.value })}
              required
            />
            <Input
              label="Model"
              placeholder="e.g. City"
              value={newVehicle.model}
              onChange={(e) => setNewVehicle({ ...newVehicle, model: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Year"
              type="number"
              value={newVehicle.year}
              onChange={(e) => setNewVehicle({ ...newVehicle, year: e.target.value })}
              required
            />
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-1.5">
                Fuel Type
              </label>
              <select
                value={newVehicle.fuel_type}
                onChange={(e) => setNewVehicle({ ...newVehicle, fuel_type: e.target.value })}
                className="w-full px-3 py-2 rounded-panel border border-edge bg-white dark:bg-slate-800 text-xs font-semibold"
              >
                <option value="Petrol">Petrol</option>
                <option value="Diesel">Diesel</option>
                <option value="Electric">Electric</option>
                <option value="CNG">CNG</option>
                <option value="Hybrid">Hybrid</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-edge">
            <Button type="button" variant="ghost" onClick={() => setShowAddVehicleModal(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={addingVehicle}>
              Save & Select Vehicle
            </Button>
          </div>
        </form>
      </div>
    </Modal>
  );
}
