import { BookingDetails } from './bookings/BookingDetails';
import { BookingCheckout } from './bookings/BookingCheckout';
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Calendar, Eye, Building2 } from 'lucide-react';
import { DashboardLayout } from '../../app/layouts/DashboardLayout';
import { Card, Button, Badge, StatusBadge, ConfirmModal, NumberPlate, EmptyState, Skeleton } from '../../shared/ui';
import { requestApi, paymentApi, billingApi } from '../../api';
import { DetailedReceiptModal } from './DetailedReceiptModal';

export function MyBookings() {
  const { id: urlBookingId } = useParams();
  const navigate = useNavigate();

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  // Status Filter
  const [view, setView] = useState('list');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Receipt Modal State
  const [receiptModalOpen, setReceiptModalOpen] = useState(false);
  const [currentReceipt, setCurrentReceipt] = useState(null);

  // Payment Modal States
  const [payModalOpen, setPayModalOpen] = useState(false);
  const [payInvoice, setPayInvoice] = useState(null);
  const [payMethod, setPayMethod] = useState('UPI');
  const [upiId, setUpiId] = useState('customer@okaxis');
  const [cardNumber, setCardNumber] = useState('4111 2222 3333 4242');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvv, setCardCvv] = useState('123');
  const [paymentState, setPaymentState] = useState('IDLE'); // 'IDLE' | 'PROCESSING' | 'FAILED' | 'SUCCESS'
  const [failureReason, setFailureReason] = useState('');

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const res = await requestApi.list();
      const list = res.requests || [];
      setRequests(list);

      // If URL has specific booking id, auto open it
      if (urlBookingId) {
        const target = list.find(r => String(r.Request_ID || r.id) === String(urlBookingId));
        if (target) {
          handleOpenDetail(target);
        } else {
          // Fetch directly
          try {
            const single = await requestApi.getById(urlBookingId);
            if (single.request) {
              setSelectedRequest(single.request);
              setDetailModalOpen(true);
            }
          } catch {
            // ignore
          }
        }
      }
    } catch {
      toast.error('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [urlBookingId]);

  const handleOpenDetail = async (reqSummary) => {
    try {
      const reqId = reqSummary.Request_ID || reqSummary.id;
      const res = await requestApi.getById(reqId);
      setSelectedRequest(res.request);
      setDetailModalOpen(true);
    } catch {
      toast.error('Could not load booking details');
    }
  };

  const handleConfirmCancel = async () => {
    if (!selectedRequest) return;
    try {
      setCancelling(true);
      const reqId = selectedRequest.Request_ID || selectedRequest.id;
      await requestApi.cancel(reqId, "Cancelled by customer");
      toast.success(`Booking #${reqId} cancelled successfully and slot released`);
      setCancelModalOpen(false);
      setDetailModalOpen(false);
      fetchBookings();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to cancel booking');
    } finally {
      setCancelling(false);
    }
  };

  // Payment trigger for completed jobs
  const handleOpenPayment = (req) => {
    if (!req.Invoice) {
      toast.error('Invoice is being processed by the workshop');
      return;
    }
    setPayInvoice(req.Invoice);
    setPaymentState('IDLE');
    setFailureReason('');
    setPayModalOpen(true);
  };

  const handleProcessPayment = async () => {
    if (!payInvoice) return;
    const invId = payInvoice.Invoice_ID || payInvoice.id;

    setPaymentState('PROCESSING');
    setFailureReason('');

    setTimeout(async () => {
      try {
        const res = await paymentApi.process(invId, payMethod, {
          amount: payInvoice.Total_Amount || payInvoice.total_amount,
          upi_id: upiId,
          card_number: cardNumber.replace(/\s+/g, '')
        });

        setPaymentState('SUCCESS');
        toast.success('Payment authorized successfully!');

        const paymentId = res.payment?.Payment_ID || res.payment?.id || res.payment_id;
        if (paymentId) {
          const recRes = await paymentApi.getReceipt(paymentId);
          setCurrentReceipt(recRes.receipt);
        }

        // Refresh request details
        if (selectedRequest) {
          const reqId = selectedRequest.Request_ID || selectedRequest.id;
          const fresh = await requestApi.getById(reqId);
          setSelectedRequest(fresh.request);
        }
        fetchBookings();
      } catch (err) {
        setPaymentState('FAILED');
        const errDesc = err.response?.data?.error || 'Payment authorization was rejected.';
        setFailureReason(errDesc);
        toast.error(errDesc);
      }
    }, 1200);
  };

  const handleOpenReceiptModal = async (req) => {
    try {
      let pId = req.Payment?.Payment_ID || req.Payment?.id || req.Invoice?.Payment?.Payment_ID;
      if (!pId && req.Invoice) {
        const invRes = await billingApi.getById(req.Invoice.Invoice_ID || req.Invoice.id);
        pId = invRes.invoice?.Payment?.Payment_ID || invRes.invoice?.Payments?.[0]?.Payment_ID;
      }
      if (pId) {
        const rec = await paymentApi.getReceipt(pId);
        setCurrentReceipt(rec.receipt);
        setReceiptModalOpen(true);
      } else {
        toast.error('Receipt record not found');
      }
    } catch {
      toast.error('Could not load receipt details');
    }
  };

  const statusOptions = [
    'ALL',
    'Pending Approval',
    'Accepted',
    'Assigned',
    'In Progress',
    'Completed',
    'Rejected',
    'Cancelled'
  ];

  const filteredRequests = statusFilter === 'ALL'
    ? requests
    : requests.filter(r => r.Status === statusFilter);

  return (
    <DashboardLayout
      title="My Service Bookings"
      subtitle="Track your work orders, mechanic assignments, and service history"
    >
      <div className="space-y-6">
        {/* Detailed Receipt Modal */}
        <DetailedReceiptModal
          isOpen={receiptModalOpen}
          onClose={() => setReceiptModalOpen(false)}
          receipt={currentReceipt}
        />

        <div className="flex justify-end gap-1" role="group" aria-label="Bookings view">
          {['list', 'board'].map(mode => <Button key={mode} size="sm" variant={view === mode ? 'teal' : 'outline'} aria-pressed={view === mode} onClick={() => setView(mode)}>{mode === 'list' ? 'List view' : 'Board view'}</Button>)}
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {statusOptions.map((st) => (
            <button
              key={st}
              aria-pressed={statusFilter === st} onClick={() => setStatusFilter(st)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                statusFilter === st
                  ? 'bg-teal-900 text-white dark:bg-yellow-signal dark:text-ink font-bold shadow-sm'
                  : 'bg-white dark:bg-slate-800 text-muted border border-edge hover:bg-slate-50'
              }`}
            >
              {st === 'ALL' ? 'All Orders' : st}
            </button>
          ))}
        </div>

        {/* Requests List */}
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => <Skeleton key={i} className="h-28 rounded-panel" />)}
          </div>
        ) : filteredRequests.length === 0 ? (
          <EmptyState
            title="No bookings found"
            description="You don't have any service orders matching this status filter."
            icon={Calendar}
          />
        ) : view === 'board' ? (
          <div data-testid="bookings-board" className="grid items-start gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {[...new Set(filteredRequests.map(r => r.Status))].map(status => <section key={status} className="rounded-panel bg-surface-muted p-3">
              <h2 className="mb-2 flex items-center justify-between text-sm font-bold">{status}<span className="font-mono">{filteredRequests.filter(r => r.Status === status).length}</span></h2>
              <div className="grid gap-2">{filteredRequests.filter(r => r.Status === status).map(r => <button key={r.Request_ID || r.id} className="ui-panel p-3 text-left hover:border-accent" onClick={() => handleOpenDetail(r)}>
                <strong className="block text-sm">Order #{r.Request_ID || r.id}</strong><span className="text-xs text-muted">{r.Vehicle?.Registration_Number || r.Vehicle_Plate} ? View details</span>
              </button>)}</div>
            </section>)}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredRequests.map((req) => {
              const reqId = req.Request_ID || req.id;
              const isUrgent = req.Urgency === 'Urgent';
              const canCancel = ['Pending Approval', 'Pending', 'Accepted'].includes(req.Status);

              return (
                <Card
                  key={reqId}
                  className="p-5 md:p-6 bg-surface-raised border border-edge rounded-panel flex flex-col md:flex-row md:items-center justify-between gap-5 shadow-soft hover:shadow-md transition"
                >
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-xs font-bold text-content">
                        Order #{reqId}
                      </span>
                      <StatusBadge status={req.Status} />
                      {isUrgent && (
                        <Badge variant="rose" size="sm">Urgent</Badge>
                      )}
                      <span className="text-xs text-slate-400 font-mono">
                        {req.Created_At ? new Date(req.Created_At).toLocaleDateString() : ''}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <h4 className="text-base sm:text-lg font-bold text-content">
                        {req.Vehicle?.Make} {req.Vehicle?.Model} ({req.Vehicle?.Year})
                      </h4>
                      {req.Vehicle && (
                        <NumberPlate registrationNumber={req.Vehicle.Registration_Number} size="sm" />
                      )}
                    </div>

                    {/* Center Name & Area */}
                    <div className="flex items-center gap-2 text-xs text-muted">
                      <Building2 className="w-3.5 h-3.5 text-teal-600" />
                      <span className="font-semibold">{req.Center?.name || req.center?.name || 'Authorized Center'}</span>
                      <span>•</span>
                      <span>{req.Slot?.Date || req.slot?.Date} ({req.Slot?.Start_Time || req.slot?.start_time})</span>
                    </div>

                    <p className="text-xs text-muted line-clamp-1 max-w-xl">
                      {req.Problem_Description || "Standard workshop scheduled inspection"}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0 pt-3 md:pt-0 border-t md:border-t-0 border-edge">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleOpenDetail(req)}
                      icon={Eye}
                    >
                      View Details
                    </Button>

                    {canCancel && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                        onClick={() => {
                          setSelectedRequest(req);
                          setCancelModalOpen(true);
                        }}
                      >
                        Cancel
                      </Button>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* ============================================================ */}
      {/* DETAILED BOOKING MODAL */}
      {/* ============================================================ */}
      <BookingDetails
          navigate={navigate}
          selectedRequest={selectedRequest}
          detailModalOpen={detailModalOpen}
          setDetailModalOpen={setDetailModalOpen}
          setCancelModalOpen={setCancelModalOpen}
          handleOpenPayment={handleOpenPayment}
          handleOpenReceiptModal={handleOpenReceiptModal}
        />

      {/* ============================================================ */}
      {/* ONLINE PAYMENT MODAL */}
      {/* ============================================================ */}
      <BookingCheckout
          setReceiptModalOpen={setReceiptModalOpen}
          payModalOpen={payModalOpen}
          setPayModalOpen={setPayModalOpen}
          payInvoice={payInvoice}
          payMethod={payMethod}
          setPayMethod={setPayMethod}
          upiId={upiId}
          setUpiId={setUpiId}
          cardNumber={cardNumber}
          setCardNumber={setCardNumber}
          cardExpiry={cardExpiry}
          setCardExpiry={setCardExpiry}
          cardCvv={cardCvv}
          setCardCvv={setCardCvv}
          paymentState={paymentState}
          setPaymentState={setPaymentState}
          failureReason={failureReason}
          handleProcessPayment={handleProcessPayment}
        />

      {/* Cancel Modal */}
      <ConfirmModal
        isOpen={cancelModalOpen}
        onClose={() => setCancelModalOpen(false)}
        onConfirm={handleConfirmCancel}
        title="Cancel Appointment?"
        message="Are you sure you want to cancel this booking? This will immediately release the reserved slot at the service center."
        confirmText="Yes, Cancel Booking"
        isDanger={true}
        isLoading={cancelling}
      />
    </DashboardLayout>
  );
}
