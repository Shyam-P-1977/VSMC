import { XCircle, FileText, CheckCircle2, RefreshCw } from 'lucide-react';
import { Button, Modal, Input } from '../../../shared/ui';

export function BookingCheckout({
  setReceiptModalOpen, payModalOpen, setPayModalOpen, payInvoice, payMethod, setPayMethod, upiId, setUpiId, cardNumber, setCardNumber, cardExpiry, setCardExpiry, cardCvv, setCardCvv, paymentState, setPaymentState, failureReason, handleProcessPayment
}) {
  return (
    <Modal
      isOpen={payModalOpen}
      onClose={() => {
        if (paymentState !== 'PROCESSING') setPayModalOpen(false);
      }}
      maxWidth="max-w-md"
      title="Secure Online Payment"
      subtitle="Settle your service invoice via UPI, Card, or NetBanking"
    >
      {payInvoice && (
        <div className="space-y-5 text-xs">
          <div className="p-4 rounded-panel bg-teal-900 text-white flex items-center justify-between">
            <div>
              <p className="text-xs text-teal-300 uppercase font-bold tracking-wider">Payable Balance</p>
              <h4 className="text-2xl font-mono font-black text-yellow-signal">
                ₹{Number(payInvoice.Total_Amount).toFixed(2)}
              </h4>
            </div>
            <span className="text-xs font-mono text-teal-200">{payInvoice.Invoice_Number}</span>
          </div>

          {paymentState === 'IDLE' && (
            <>
              <div className="grid grid-cols-3 gap-2">
                {['UPI', 'Card', 'NetBanking'].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setPayMethod(m)}
                    className={`py-2 rounded-xl text-xs font-bold border transition ${
                      payMethod === m
                        ? 'bg-yellow-signal border-yellow-signal text-ink shadow-sm'
                        : 'bg-surface-muted border-edge text-muted'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>

              {payMethod === 'UPI' && (
                <div className="space-y-2">
                  <Input
                    label="UPI ID"
                    placeholder="e.g. mobile@upi, customer@oksbi"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                  />
                  <div className="flex gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => setUpiId('customer@okaxis')}
                      className="text-teal-600 dark:text-yellow-signal underline"
                    >
                      Sample Pass (customer@okaxis)
                    </button>
                    <span>•</span>
                    <button
                      type="button"
                      onClick={() => setUpiId('test.fail@upi')}
                      className="text-rose-500 underline"
                    >
                      Sample Fail (test.fail@upi)
                    </button>
                  </div>
                </div>
              )}

              {payMethod === 'Card' && (
                <div className="space-y-2">
                  <Input
                    label="Card Number"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    helperText="Hint: Card ending in '0000' tests failure condition"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <Input
                      label="Expiry"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                    />
                    <Input
                      label="CVV"
                      type="password"
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value)}
                    />
                  </div>
                  <div className="flex gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => setCardNumber('4111 2222 3333 4242')}
                      className="text-teal-600 dark:text-yellow-signal underline"
                    >
                      Sample Pass (...4242)
                    </button>
                    <span>•</span>
                    <button
                      type="button"
                      onClick={() => setCardNumber('4111 2222 3333 0000')}
                      className="text-rose-500 underline"
                    >
                      Sample Fail (...0000)
                    </button>
                  </div>
                </div>
              )}

              {payMethod === 'NetBanking' && (
                <p className="text-slate-500 text-xs">
                  Simulated redirection to HDFC / SBI NetBanking portal. Click authorize to settle balance.
                </p>
              )}

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-edge">
                <Button variant="ghost" onClick={() => setPayModalOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" onClick={handleProcessPayment}>
                  Authorize ₹{Number(payInvoice.Total_Amount).toFixed(2)}
                </Button>
              </div>
            </>
          )}

          {paymentState === 'PROCESSING' && (
            <div className="py-8 text-center space-y-3">
              <div className="w-10 h-10 border-4 border-teal-600 border-t-yellow-signal rounded-full animate-spin mx-auto" />
              <p className="font-bold text-content">Processing transaction...</p>
            </div>
          )}

          {paymentState === 'FAILED' && (
            <div className="py-6 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
                <XCircle className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-rose-600">Transaction Failed</h4>
              <p className="text-slate-500">{failureReason || 'Declined by gateway.'}</p>
              <div className="pt-2">
                <Button variant="primary" onClick={() => setPaymentState('IDLE')} icon={RefreshCw}>
                  Retry Payment
                </Button>
              </div>
            </div>
          )}

          {paymentState === 'SUCCESS' && (
            <div className="py-6 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-emerald-600">Payment Approved!</h4>
              <p className="text-slate-500">Invoice settled. You can now download or view your official receipt.</p>
              <div className="pt-2 flex justify-center gap-2">
                <Button
                  variant="primary"
                  onClick={() => {
                    setPayModalOpen(false);
                    setReceiptModalOpen(true);
                  }}
                  icon={FileText}
                >
                  View Official Receipt
                </Button>
                <Button variant="outline" onClick={() => setPayModalOpen(false)}>
                  Done
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}
