import { useRef } from 'react';
import { useAuth } from '../../app/context/AuthContext';
import { DispatchTable } from './bookings/DispatchTable';
import { RejectBookingDialog } from './bookings/RejectBookingDialog';
import { AssignMechanicDrawer } from './bookings/AssignMechanicDrawer';
import { WorkshopBookingDrawer } from './bookings/WorkshopBookingDrawer';
import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Search, Copy, CheckCheck, Building2 } from 'lucide-react';
import { DashboardLayout } from '../../app/layouts/DashboardLayout';
import { Button } from '../../shared/ui';
import { requestApi, mechanicApi, centerApi } from '../../api';

const REJECTION_REASONS = [
  'Slot not available',
  'Service not offered',
  'Parts unavailable',
  'Fully booked',
  'Other'
];

export function AdminBookings() {
  const { user } = useAuth();
  const viewKey = 'vscms_booking_view_' + user.User_ID;
  const [hasView,setHasView] = useState(() => Boolean(localStorage.getItem(viewKey)));
  const [error,setError] = useState('');
  const sequence = useRef(0);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('Pending Approval'); // Default to Appointment Requests
  const [urgencyFilter, setUrgencyFilter] = useState('');
  const [center, setCenter] = useState(null);
  const [copiedCode, setCopiedCode] = useState(false);

  // Selected Booking Details
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [detailDrawerOpen, setDetailDrawerOpen] = useState(false);

  // Mechanic Assignment Drawer
  const [assignDrawerOpen, setAssignDrawerOpen] = useState(false);
  const [availableMechanics, setAvailableMechanics] = useState([]);
  const [selectedMechanicId, setSelectedMechanicId] = useState(null);
  const [assigning, setAssigning] = useState(false);

  // Reject Modal State
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectReasonCategory, setRejectReasonCategory] = useState('Slot not available');
  const [rejectReasonText, setRejectReasonText] = useState('');
  const [rejecting, setRejecting] = useState(false);

  // Accept Action Loading
  const [acceptingId, setAcceptingId] = useState(null);

  useEffect(() => {
    centerApi.getCenterProfile()
      .then(res => { if (res.center) setCenter(res.center); })
      .catch(() => {});
  }, []);

  const handleCopyCode = (code) => {
    if (!code) return;
    navigator.clipboard.writeText(code);
    setCopiedCode(true);
    toast.success(`Service Center Code "${code}" copied to clipboard!`);
    setTimeout(() => setCopiedCode(false), 2500);
  };

  const fetchBookings = async () => {
    const current = ++sequence.current;
    setError('');
    try {
      setLoading(true);
      const params = {};
      if (statusFilter && statusFilter !== 'ALL') params.status = statusFilter;
      if (urgencyFilter) params.urgency = urgencyFilter;
      const res = await requestApi.list(params);
      let list = res.requests || [];

      // If viewing Pending Approval, sort urgent first!
      if (statusFilter === 'Pending Approval') {
        const urgencyWeight = { 'Urgent': 3, 'Soon': 2, 'Routine': 1 };
        list.sort((a, b) => (urgencyWeight[b.Urgency] || 1) - (urgencyWeight[a.Urgency] || 1));
      }

      if (sequence.current === current) setBookings(list);
    } catch {
      if (sequence.current === current) setError('Could not load workshop bookings.');
    } finally {
      if (sequence.current === current) setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [statusFilter, urgencyFilter]);

  // Fetch Center Mechanics
  const fetchMechanics = async () => {
    try {
      const res = await centerApi.getCenterMechanics();
      setAvailableMechanics(res.mechanics || []);
    } catch {
      // Fallback
      try {
        const fallback = await mechanicApi.getAvailable();
        setAvailableMechanics(fallback.mechanics || []);
      } catch {
        toast.error('Could not load workshop mechanics');
      }
    }
  };

  // Open Detail
  const handleOpenDetail = async (booking) => {
    try {
      const bId = booking.Request_ID || booking.id;
      const res = await requestApi.getById(bId);
      setSelectedBooking(res.request);
      setDetailDrawerOpen(true);
    } catch {
      toast.error('Could not load booking details');
    }
  };

  // ACCEPT Workflow
  const handleAcceptBooking = async (booking) => {
    const bId = booking.Request_ID || booking.id;
    try {
      setAcceptingId(bId);
      await requestApi.accept(bId);
      toast.success(`Booking #${bId} ACCEPTED! Slot confirmed and customer notified.`);
      fetchBookings();
      if (detailDrawerOpen && selectedBooking) {
        const updated = await requestApi.getById(bId);
        setSelectedBooking(updated.request);
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to accept booking');
    } finally {
      setAcceptingId(null);
    }
  };

  // REJECT Workflow
  const handleOpenRejectModal = (booking) => {
    setSelectedBooking(booking);
    setRejectReasonCategory('Slot not available');
    setRejectReasonText('Selected slot is no longer available at our workshop.');
    setRejectModalOpen(true);
  };

  const handleConfirmReject = async (e) => {
    e.preventDefault();
    if (!selectedBooking) return;
    const bId = selectedBooking.Request_ID || selectedBooking.id;

    if (!rejectReasonText || rejectReasonText.trim().length < 10) {
      toast.error('Rejection reason must be at least 10 characters long');
      return;
    }

    try {
      setRejecting(true);
      await requestApi.reject(bId, rejectReasonText.trim(), rejectReasonCategory);
      toast.success(`Booking #${bId} declined. Slot released and customer notified with reason.`);
      setRejectModalOpen(false);
      setDetailDrawerOpen(false);
      fetchBookings();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to reject booking');
    } finally {
      setRejecting(false);
    }
  };

  // ASSIGN MECHANIC Workflow
  const handleOpenAssignDrawer = async (booking) => {
    setSelectedBooking(booking);
    setSelectedMechanicId(null);
    await fetchMechanics();
    setAssignDrawerOpen(true);
  };

  const handleConfirmAssign = async () => {
    if (!selectedBooking || !selectedMechanicId) {
      toast.error('Please choose a mechanic to assign');
      return;
    }
    const bId = selectedBooking.Request_ID || selectedBooking.id;

    try {
      setAssigning(true);
      await requestApi.assign(bId, selectedMechanicId);
      toast.success(`Mechanic assigned to Order #${bId}. Mechanic and customer notified!`);
      setAssignDrawerOpen(false);
      fetchBookings();
      if (detailDrawerOpen && selectedBooking) {
        const updated = await requestApi.getById(bId);
        setSelectedBooking(updated.request);
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Mechanic assignment failed');
    } finally {
      setAssigning(false);
    }
  };

  const filteredBookings = bookings.filter(b => {
    if (!search) return true;
    const q = search.toLowerCase();
    const cName = b.Customer?.Name || b.customer?.name || '';
    const plate = b.Vehicle?.Registration_Number || b.vehicle?.plate || '';
    const id = String(b.Request_ID || b.id);
    return cName.toLowerCase().includes(q) || plate.toLowerCase().includes(q) || id.includes(q);
  });

  const statusTabs = [
    { label: 'Pending Approval', value: 'Pending Approval', badge: 'Requests' },
    { label: 'Accepted', value: 'Accepted' },
    { label: 'Assigned', value: 'Assigned' },
    { label: 'In Progress', value: 'In Progress' },
    { label: 'Completed', value: 'Completed' },
    { label: 'Rejected', value: 'Rejected' },
    { label: 'Cancelled', value: 'Cancelled' },
    { label: 'All', value: 'ALL' }
  ];

  return (
    <DashboardLayout
      title="Appointment Requests & Work Orders"
      subtitle="Review customer requests, accept or reject slots, and dispatch verified technicians"
    >
      <div className="space-y-6">
        {/* Service Center Identification & Code Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 sm:p-5 rounded-panel bg-gradient-to-r from-teal-900 to-teal-800 text-white shadow-md border border-teal-700/50">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-yellow-signal text-teal-950 flex items-center justify-center font-bold shadow-sm shrink-0">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-display font-black text-lg text-white">
                  {center?.name || 'Authorized Service Center'}
                </h3>
                <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  {center?.approval_status || 'Approved'}
                </span>
              </div>
              <p className="text-xs text-teal-200">
                {center?.city ? `${center.city}, ${center.area || ''}` : 'Operational Workshop'} • Share code below with mechanics
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 bg-white/10 backdrop-blur-sm px-3.5 py-2 rounded-xl border border-white/15 self-start sm:self-auto">
            <span className="text-xs font-extrabold uppercase tracking-wider text-teal-200">
              CENTER CODE:
            </span>
            <span className="font-mono text-base font-black text-yellow-signal tracking-wider">
              {center?.center_code || ''}
            </span>
            <button
              type="button"
              onClick={() => handleCopyCode(center?.center_code || '')}
              className="p-1.5 rounded-lg bg-yellow-signal hover:bg-yellow-400 text-teal-950 text-xs font-bold transition-transform active:scale-95 cursor-pointer ml-1"
              title="Copy Center Code"
            >
              {copiedCode ? <CheckCheck className="w-3.5 h-3.5 text-emerald-950" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Top Filter Tabs & Search */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-surface-muted rounded-panel border border-edge max-w-fit">
            {statusTabs.map(tab => {
              const isActive = statusFilter === tab.value;
              return (
                <button
                  key={tab.label}
                  onClick={() => setStatusFilter(tab.value)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
                    isActive
                      ? 'bg-teal-900 text-white shadow-sm dark:bg-yellow-signal dark:text-ink font-bold'
                      : 'text-muted hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <span>{tab.label}</span>
                  {tab.badge && (
                    <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3">
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                aria-label="Search orders" placeholder="Search orders, plates, customer..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-surface-raised border border-edge rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>

            <select
              aria-label="Filter by urgency" value={urgencyFilter}
              onChange={e => setUrgencyFilter(e.target.value)}
              className="px-3 py-2 bg-surface-raised border border-edge rounded-xl text-xs font-semibold text-muted focus:outline-none focus:ring-2 focus:ring-teal-600"
            >
              <option value="">All Urgencies</option>
              <option value="Urgent">Urgent</option>
              <option value="Soon">Soon</option>
              <option value="Routine">Routine</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="ghost" size="sm" onClick={() => { try { localStorage.setItem(viewKey, JSON.stringify({ statusFilter, urgencyFilter, search })); setHasView(true); toast.success('Saved booking view'); } catch { toast.error('Could not save this view'); } }}>Save current view</Button>
          {hasView && <Button size="sm" variant="outline" onClick={() => { try { const saved = JSON.parse(localStorage.getItem(viewKey)); setStatusFilter(saved.statusFilter); setUrgencyFilter(saved.urgencyFilter); setSearch(saved.search); } catch { setHasView(false); } }}>Restore saved view</Button>}
        </div>
        <DispatchTable rows={filteredBookings} onInspect={handleOpenDetail} onAssign={handleOpenAssignDrawer} onAccept={handleAcceptBooking} onReject={handleOpenRejectModal} onRefresh={fetchBookings} acceptingId={acceptingId} loading={loading} error={error} />
      </div>

      {/* ============================================================ */}
      {/* REJECT MODAL (Mandatory Reason with Dropdown & Min 10 Chars) */}
      {/* ============================================================ */}
      <RejectBookingDialog
          selectedBooking={selectedBooking}
          rejectModalOpen={rejectModalOpen}
          setRejectModalOpen={setRejectModalOpen}
          rejectReasonCategory={rejectReasonCategory}
          setRejectReasonCategory={setRejectReasonCategory}
          rejectReasonText={rejectReasonText}
          setRejectReasonText={setRejectReasonText}
          rejecting={rejecting}
          handleConfirmReject={handleConfirmReject}
          REJECTION_REASONS={REJECTION_REASONS}
        />

      {/* ============================================================ */}
      {/* ASSIGN MECHANIC DRAWER */}
      {/* ============================================================ */}
      <AssignMechanicDrawer
          selectedBooking={selectedBooking}
          assignDrawerOpen={assignDrawerOpen}
          setAssignDrawerOpen={setAssignDrawerOpen}
          availableMechanics={availableMechanics}
          selectedMechanicId={selectedMechanicId}
          setSelectedMechanicId={setSelectedMechanicId}
          assigning={assigning}
          handleConfirmAssign={handleConfirmAssign}
        />

      {/* ============================================================ */}
      {/* DETAIL INSPECTION DRAWER */}
      {/* ============================================================ */}
      <WorkshopBookingDrawer
          selectedBooking={selectedBooking}
          detailDrawerOpen={detailDrawerOpen}
          setDetailDrawerOpen={setDetailDrawerOpen}
          handleAcceptBooking={handleAcceptBooking}
          handleOpenRejectModal={handleOpenRejectModal}
          handleOpenAssignDrawer={handleOpenAssignDrawer}
        />
    </DashboardLayout>
  );
}
