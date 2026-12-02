import { useRef } from 'react';
import { ErrorState } from '../../shared/ui';
import { RevenueReport } from './reports/RevenueReport';
import { BookingsReport } from './reports/BookingsReport';
import { CustomersReport } from './reports/CustomersReport';
import { InventoryReport } from './reports/InventoryReport';
import { MechanicsReport } from './reports/MechanicsReport';
import { CustomerHistoryDrawer } from './reports/CustomerHistoryDrawer';
import { useState, useEffect, useMemo } from 'react';
import toast from 'react-hot-toast';
import { BarChart3, Calendar, Printer, DollarSign, Wrench, Package, FileSpreadsheet, Users } from 'lucide-react';

import { DashboardLayout } from '../../app/layouts/DashboardLayout';
import { Button } from '../../shared/ui';
import { reportApi } from '../../api';

const COLORS = ['#065F5B', '#FFD60A', '#10B981', '#3B82F6', '#EF4444', '#8B5CF6'];

export function AdminReports() {
  const [activeTab, setActiveTab] = useState('revenue');
  const [fromDate, setFromDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 30);
    return d.toISOString().split('T')[0];
  });
  const [toDate, setToDate] = useState(() => new Date().toISOString().split('T')[0]);

  const [loading, setLoading] = useState(true);
  const [reportData, setReportData] = useState(null);
  const [exporting, setExporting] = useState(false);

  // Customer Tab State
  const [customerSearch, setCustomerSearch] = useState('');
  const [selectedCustomerForDrawer, setSelectedCustomerForDrawer] = useState(null);
  const [customerDrawerOpen, setCustomerDrawerOpen] = useState(false);

  const sequence = useRef(0);
  const [error, setError] = useState('');
  const fetchReport = async () => {
    const current = ++sequence.current;
    setReportData(null); setError('');
    try {
      setLoading(true);
      let data = null;
      if (activeTab === 'revenue') {
        data = await reportApi.revenue(fromDate, toDate);
      } else if (activeTab === 'bookings') {
        data = await reportApi.bookings(fromDate, toDate);
      } else if (activeTab === 'customers') {
        data = await reportApi.customerPerformance(fromDate, toDate);
      } else if (activeTab === 'inventory') {
        data = await reportApi.inventory(fromDate, toDate);
      } else if (activeTab === 'mechanics') {
        data = await reportApi.mechanicPerformance(fromDate, toDate);
      }
      if (activeTab === 'revenue') {
        const totals = new Map();
        for (const invoice of data.invoices || []) {
          const date = invoice.Created_At?.slice(0,10);
          if (date) totals.set(date, (totals.get(date) || 0) + Number(invoice.Total_Amount || 0));
        }
        data.daily_trend = Array.from(totals, ([date,amount]) => ({date,amount})).sort((a,b) => a.date.localeCompare(b.date));
      }
      if (activeTab === 'bookings') data.status_breakdown = Object.entries(data.summary?.by_status || {}).map(([status,count]) => ({status,name:status,count}));
      if (current === sequence.current) setReportData(data);
    } catch {
      if (current === sequence.current) setError('Could not load the report.');
    } finally {
      if (current === sequence.current) setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, [activeTab, fromDate, toDate]);

  const handleExportCsv = async () => {
    try {
      setExporting(true);
      let blob = null;
      let filename = `${activeTab}_report_${fromDate}_to_${toDate}.csv`;

      if (activeTab === 'revenue') {
        blob = await reportApi.revenue(fromDate, toDate, true);
      } else if (activeTab === 'bookings') {
        blob = await reportApi.bookings(fromDate, toDate, true);
      } else if (activeTab === 'customers') {
        blob = await reportApi.customerPerformance(fromDate, toDate, true);
        filename = `customer_performance_${fromDate}_to_${toDate}.csv`;
      } else if (activeTab === 'inventory') {
        blob = await reportApi.inventory(fromDate, toDate, true);
        filename = `inventory_report_${fromDate}_to_${toDate}.csv`;
      } else if (activeTab === 'mechanics') {
        blob = await reportApi.mechanicPerformance(fromDate, toDate, true);
      }

      if (blob) {
        const url = window.URL.createObjectURL(new Blob([blob], { type: 'text/csv' }));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', filename);
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        toast.success('CSV report downloaded');
      }
    } catch {
      toast.error('Failed to export CSV report');
    } finally {
      setExporting(false);
    }
  };

  const handleOpenCustomerDrawer = (customer) => {
    setSelectedCustomerForDrawer(customer);
    setCustomerDrawerOpen(true);
  };

  const filteredCustomers = useMemo(() => {
    if (!reportData?.customers) return [];
    if (!customerSearch.trim()) return reportData.customers;
    const q = customerSearch.toLowerCase();
    return reportData.customers.filter(c =>
      c.name?.toLowerCase().includes(q) ||
      c.contact?.toLowerCase().includes(q) ||
      c.email?.toLowerCase().includes(q) ||
      c.vehicles?.some(v =>
        v.Registration_Number?.toLowerCase().includes(q) ||
        v.Make?.toLowerCase().includes(q) ||
        v.Model?.toLowerCase().includes(q)
      )
    );
  }, [reportData?.customers, customerSearch]);

  return (
    <DashboardLayout
      title="Analytics & Executive Reports"
      subtitle="Financial health, operational throughput, inventory valuation, and workshop technician KPIs"
    >
      <div className="space-y-6">
        {error && <ErrorState description={error} onRetry={fetchReport} />}
        {/* Date Filter & Export Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-panel bg-surface-raised border border-edge shadow-sm">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 text-xs font-bold text-neutral-500 uppercase">
              <Calendar className="w-4 h-4 text-teal-700 dark:text-teal-400" />
              Reporting Window:
            </div>
            <input
              type="date"
              value={fromDate}
              onChange={e => setFromDate(e.target.value)}
              className="bg-surface-muted border border-edge rounded-xl px-3 py-1.5 text-xs font-semibold text-content"
            />
            <span className="text-neutral-400 text-xs">to</span>
            <input
              type="date"
              value={toDate}
              onChange={e => setToDate(e.target.value)}
              className="bg-surface-muted border border-edge rounded-xl px-3 py-1.5 text-xs font-semibold text-content"
            />
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              loading={exporting}
              onClick={handleExportCsv}
            >
              <FileSpreadsheet className="w-4 h-4 mr-1.5 text-emerald-600" />
              Export CSV
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => window.print()}
            >
              <Printer className="w-4 h-4 mr-1.5" />
              Print
            </Button>
          </div>
        </div>

        {/* Report Sub-Tabs */}
        <div className="flex border-b border-edge overflow-x-auto">
          {[
            { id: 'revenue', label: 'Revenue & Cashflow', icon: DollarSign },
            { id: 'bookings', label: 'Service Volume & Bookings', icon: BarChart3 },
            { id: 'customers', label: 'Customer Performance & Activity', icon: Users },
            { id: 'inventory', label: 'Inventory & Parts Consumption', icon: Package },
            { id: 'mechanics', label: 'Mechanic Throughput', icon: Wrench },
          ].map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-5 py-3 text-sm font-bold border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-teal-700 text-teal-800 dark:border-signal-yellow dark:text-signal-yellow'
                    : 'border-transparent text-neutral-500 hover:text-neutral-900 dark:hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: REVENUE REPORT */}
        {activeTab === 'revenue' && (
          <RevenueReport
          loading={loading}
          reportData={reportData}
        />
        )}

        {/* TAB 2: BOOKINGS REPORT */}
        {activeTab === 'bookings' && (
          <BookingsReport
          loading={loading}
          reportData={reportData}
          COLORS={COLORS}
        />
        )}

        {/* TAB 3: CUSTOMER PERFORMANCE & ACTIVITY */}
        {activeTab === 'customers' && (
          <CustomersReport
          loading={loading}
          reportData={reportData}
          customerSearch={customerSearch}
          setCustomerSearch={setCustomerSearch}
          handleOpenCustomerDrawer={handleOpenCustomerDrawer}
          filteredCustomers={filteredCustomers}
        />
        )}

        {/* TAB 3: INVENTORY REPORT */}
        {activeTab === 'inventory' && (
          <InventoryReport
          loading={loading}
          reportData={reportData}
        />
        )}

        {/* TAB 4: MECHANIC PERFORMANCE REPORT */}
        {activeTab === 'mechanics' && (
          <MechanicsReport
          loading={loading}
          reportData={reportData}
        />
        )}

        {/* Customer Appointment History Drawer */}
        <CustomerHistoryDrawer
          selectedCustomerForDrawer={selectedCustomerForDrawer}
          customerDrawerOpen={customerDrawerOpen}
          setCustomerDrawerOpen={setCustomerDrawerOpen}
        />
      </div>
    </DashboardLayout>
  );
}
