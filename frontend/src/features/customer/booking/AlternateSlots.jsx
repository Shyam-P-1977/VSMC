import { Modal } from '../../../shared/ui';
import toast from 'react-hot-toast';
import { Calendar, AlertCircle } from 'lucide-react';
import { Button } from '../../../shared/ui';

export function AlternateSlots({
  navigate, center, setSelectedDate, setSelectedSlotId, slotCheckResult, setSlotCheckResult, setSlotUnavailableModalOpen
}) {
  return (
    <Modal isOpen onClose={() => setSlotUnavailableModalOpen(false)} title="Choose an alternate slot">
      <div className="space-y-3">
        <div className="w-12 h-12 rounded-panel bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center mb-4">
          <AlertCircle className="w-6 h-6" />
        </div>

        <h3 className="text-xl font-bold text-content mb-2">
          This slot is no longer available.
        </h3>
        <p className="text-xs text-muted mb-6 leading-relaxed">
          The selected time window at {center?.name} is fully booked or was just taken by another customer. Please choose an alternate slot at this center or explore other authorized workshops.
        </p>

        {/* Suggested Alternate Slots (Up to 3) */}
        {slotCheckResult?.alternates && slotCheckResult.alternates.length > 0 && (
          <div className="mb-6 space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-yellow-signal block">
              Suggested Alternate Slots:
            </span>
            <div className="space-y-1.5">
              {slotCheckResult.alternates.slice(0, 3).map((alt) => (
                <button
                  key={alt.id}
                  type="button"
                  onClick={() => {
                    setSelectedDate(alt.date);
                    setSelectedSlotId(alt.id);
                    setSlotCheckResult({ available: true });
                    setSlotUnavailableModalOpen(false);
                    toast.success(`Selected alternate slot: ${alt.date} (${alt.time_window})`);
                  }}
                  className="w-full p-3 rounded-xl border border-edge hover:border-teal-500 bg-slate-50 dark:bg-slate-800/80 text-left text-xs font-semibold flex items-center justify-between group transition"
                >
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-teal-600" />
                    <span>{alt.date} ({alt.time_window})</span>
                  </div>
                  <span className="text-xs text-teal-600 group-hover:underline">Pick Slot</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Modal Buttons */}
        <div className="space-y-2.5">
          <Button
            variant="primary"
            className="w-full"
            onClick={() => setSlotUnavailableModalOpen(false)}
          >
            Choose another slot
          </Button>
          <Button
            variant="outline"
            className="w-full"
            onClick={() => {
              setSlotUnavailableModalOpen(false);
              navigate('/customer/centers');
            }}
          >
            Choose another service center
          </Button>
        </div>
      </div>
    </Modal>
  );
}
