import { VehicleAndSlotStep } from './booking/VehicleAndSlotStep';
import { ProblemAndServicesStep } from './booking/ProblemAndServicesStep';
import { ReviewStep } from './booking/ReviewStep';
import { AlternateSlots } from './booking/AlternateSlots';
import { AddVehicleForm } from './booking/AddVehicleForm';
import { Link, useSearchParams } from 'react-router-dom';
import { DashboardLayout } from '../../app/layouts/DashboardLayout';
import { useBookingWizard } from './booking/useBookingWizard';
import * as options from './booking/bookingOptions';
import { Card, Stepper } from '../../shared/ui';
import { Building2, CalendarDays } from 'lucide-react';

const steps = [{ label: 'Vehicle & slot' }, { label: 'Problem & services' }, { label: 'Review' }];
function Booking() {
  const booking = useBookingWizard();
  return <DashboardLayout title="Book Service Appointment" subtitle="Choose a time, describe the work, then review your appointment.">
    <div className="grid min-w-0 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_17rem]" data-testid="booking-wizard">
      <div className="min-w-0 space-y-4"><Stepper steps={steps} currentStep={booking.step} onStepClick={booking.setStep} />
        {booking.step === 1 && <VehicleAndSlotStep {...booking} />}
        {booking.step === 2 && <ProblemAndServicesStep {...booking} {...options} />}
        {booking.step === 3 && <ReviewStep {...booking} {...options} />}
      </div>
      <aside className="min-w-0 space-y-3 lg:sticky lg:top-24">
        <Card variant="teal"><Building2 className="mb-3 size-5 text-yellow-signal" /><p className="text-xs font-semibold text-teal-100">Selected service center</p><h2 className="mt-1 text-xl font-bold">{booking.center?.name || 'Loading workshop?'}</h2><p className="mt-2 text-sm text-teal-100">{booking.center?.address}</p><Link className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-yellow-signal underline" to="/customer/centers">Change Center</Link></Card>
        <Card><CalendarDays className="mb-2 size-5 text-accent" /><h2 className="font-bold">Appointment summary</h2><dl className="mt-3 grid gap-3 text-sm">
          <div><dt className="text-muted">Vehicle</dt><dd>{booking.selectedVehicle?.Registration_Number || 'Choose a vehicle'}</dd></div>
          <div><dt className="text-muted">Date and time</dt><dd>{booking.selectedDate} {booking.selectedSlot?.start_time || booking.selectedSlot?.Start_Time}</dd></div>
          <div><dt className="text-muted">Estimated base cost</dt><dd>?{booking.estimatedMin.toLocaleString('en-IN')}</dd></div>
        </dl><p className="mt-4 border-t border-edge pt-3 text-xs text-muted">Your draft stays on this device. Reattach photos after reloading.</p></Card>
      </aside>
    </div>
    {booking.slotUnavailableModalOpen && <AlternateSlots {...booking} />}
    {booking.showAddVehicleModal && <AddVehicleForm {...booking} />}
  </DashboardLayout>;
}
export function BookServiceWizard() {
  const [params] = useSearchParams();
  return <Booking key={params.toString()} />;
}
