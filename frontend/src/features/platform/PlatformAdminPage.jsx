import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Building2, CalendarDays, ClipboardCheck, Users } from 'lucide-react';
import { DashboardLayout } from '../../app/layouts/DashboardLayout';
import { Button, DataTable, Drawer, Modal, Select, StatCard, StatusBadge, Tabs, Textarea } from '../../shared/ui';
import { centerApi } from '../../api';

const tabs = [
  { id: 'centers', label: 'Service centers', panelId: 'platform-data' },
  { id: 'customers', label: 'Registered customers', panelId: 'platform-data' },
  { id: 'bookings', label: 'Statewide bookings', panelId: 'platform-data' },
];
const statuses = ['All', 'Pending', 'Approved', 'Rejected', 'Suspended'];
const fields = {
  centers: [
    ['Workshop', 'name'], ['Code', 'center_code'], ['City', 'city'], ['Area', 'area'],
    ['Approval', 'approval_status'], ['Address', 'address'], ['Phone', 'phone'], ['Email', 'email'], ['Rating', 'avg_rating'],
  ],
  customers: [['Name', 'Name'], ['Email', 'Email'], ['Contact', 'Contact'], ['City', 'city'], ['Area', 'area'], ['Customer ID', 'User_ID']],
  bookings: [
    ['Order', 'Request_ID'], ['Status', 'Status'], ['Customer', 'Customer_Name'],
    ['Vehicle', row => row.Vehicle?.Registration_Number || row.Vehicle_Plate],
    ['Workshop', row => row.center_name || row.Center?.name || row.center_id], ['Urgency', 'Urgency'],
    ['Appointment', row => [row.Slot?.Date, row.Slot?.Start_Time].filter(Boolean).join(' ')], ['Description', 'Problem_Description'],
  ],
};
const valueOf = (row, key) => (typeof key === 'function' ? key(row) : row[key]) ?? '—';

export function PlatformAdminPage() {
  const [tab, setTab] = useState('centers');
  const [filter, setFilter] = useState('All');
  const [revision, refresh] = useState(0);
  const [stats, setStats] = useState(null);
  const [result, setResult] = useState({ rows: [], loading: true });
  const [detail, setDetail] = useState(null);
  const [action, setAction] = useState(null);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let current = true;
    centerApi.getPlatformStats().then(r => { if (current) setStats(r.stats); }).catch(() => { if (current) setStats(null); });
    return () => { current = false; };
  }, [revision]);
  useEffect(() => {
    let current = true;
    setResult({ rows: [], loading: true });
    const fetch = tab === 'centers' ? centerApi.getPlatformCenters(filter) : tab === 'bookings' ? centerApi.getPlatformBookings() : centerApi.getPlatformCustomers();
    fetch.then(r => { if (current) setResult({rows:r[tab] || []}); }).catch(() => { if (current) setResult({rows:[],error:'Could not load the platform directory.'}); });
    return () => { current = false; };
  }, [tab,filter,revision]);

  function choose(id) { setTab(id); setDetail(null); setAction(null); }
  function review(center, type) { setAction({ center, type }); setReason(''); }
  async function submit(event) {
    event.preventDefault();
    if (busy || !action) return;
    setBusy(true);
    try {
      if (action.type === 'Reject') await centerApi.rejectPlatformCenter(action.center.id,reason.trim());
      else if (action.type === 'Suspend') await centerApi.suspendPlatformCenter(action.center.id,reason.trim());
      else await centerApi.approvePlatformCenter(action.center.id);
      toast.success('Workshop status updated'); setAction(null); setDetail(null); refresh(n => n+1);
    } catch (e) { toast.error(e.response?.data?.error || 'Could not update the workshop.'); }
    finally { setBusy(false); }
  }
  function actions(row) {
    const next = row.approval_status === 'Pending' ? ['Approve','Reject'] : row.approval_status === 'Approved' ? ['Suspend'] : ['Reinstate'];
    return <div className="flex flex-wrap justify-end gap-1"><Button size="sm" variant="outline" onClick={() => setDetail(row)}>Inspect</Button>{tab === 'centers' && next.map(type => <Button key={type} size="sm" variant={type==='Approve' ? 'primary' : 'ghost'} onClick={() => review(row,type)}>{type}</Button>)}</div>;
  }
  const columns = fields[tab].slice(0,5).map(([header,accessor]) => ({
    id: header, header, accessor, sortable:true,
    cell: row => ['Approval','Status'].includes(header) ? <StatusBadge status={valueOf(row,accessor)} /> : valueOf(row,accessor),
  }));
  return <DashboardLayout title="Platform operations" subtitle="Manage workshop approvals and review activity across the network.">
    <div className="space-y-5" data-testid="platform-operations">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{[
        ['Service centers',stats?.total_centers,Building2], ['Pending reviews',stats?.pending_centers,ClipboardCheck],
        ['Registered customers',stats?.total_customers,Users], ['Work orders',stats?.total_requests,CalendarDays],
      ].map(([title,value,icon]) => <StatCard key={title} title={title} value={value ?? '—'} icon={icon} />)}</div>
      <Tabs id="platform-tabs" tabs={tabs} activeTab={tab} label="Platform directory" onChange={choose} />
      <section id="platform-data" role="tabpanel" aria-labelledby={'platform-tabs-tab-'+tab}>
        <DataTable key={tab} testId="platform-table" columns={[...columns,{id:'actions',header:'Actions',cell:actions}]} data={result.rows} keyField={{centers:'id',bookings:'Request_ID',customers:'User_ID'}[tab]} label={tabs.find(t=>t.id===tab).label}
          loading={result.loading} error={result.error} onRetry={() => refresh(n=>n+1)} emptyMessage={'No matching '+tab}
          actions={tab === 'centers' && <Select label="Approval status" value={filter} onChange={e=>setFilter(e.target.value)} options={statuses.map(value=>({value,label:value}))} />} />
      </section>
    </div>
    <Drawer isOpen={Boolean(detail)} onClose={() => setDetail(null)} title={detail?.name || detail?.Name || 'Booking details'}>
      {detail && <dl className="grid gap-3">{fields[tab].map(([title,key]) => <div key={title} className="border-b border-edge pb-2"><dt className="text-xs text-muted">{title}</dt><dd className="mt-1 break-words text-sm font-semibold">{valueOf(detail,key)}</dd></div>)}</dl>}
    </Drawer>
    <Modal isOpen={Boolean(action)} onClose={() => { if (!busy) setAction(null); }} title={action?.type+' workshop'}>
      {action && <form onSubmit={submit} className="space-y-4"><p className="font-semibold">{action.center.name}</p>
        {['Reject','Suspend'].includes(action.type) && <Textarea label="Reason for this decision" value={reason} onChange={e=>setReason(e.target.value)} required />}
        <div className="flex justify-end gap-2"><Button variant="outline" disabled={busy} onClick={()=>setAction(null)}>Cancel</Button><Button type="submit" isLoading={busy} disabled={['Reject','Suspend'].includes(action.type) && !reason.trim()}>Confirm {action.type.toLowerCase()}</Button></div>
      </form>}
    </Modal>
  </DashboardLayout>;
}
