import { useState } from 'react';
import toast from 'react-hot-toast';
import { Button, Checkbox, ConfirmModal, DataTable, StatusBadge } from '../../../shared/ui';
import { requestApi } from '../../../api';

const fields = [
  { id: 'order', header: 'Order', accessor: row => row.Request_ID || row.id },
  { id: 'customer', header: 'Customer', accessor: row => row.Customer?.Name || row.customer?.name || '' },
  { id: 'vehicle', header: 'Vehicle', accessor: row => row.Vehicle?.Registration_Number || row.vehicle?.plate || '' },
  { id: 'slot', header: 'Appointment', accessor: row => [row.Slot?.Date || row.slot?.date, row.Slot?.Start_Time || row.slot?.start_time].filter(Boolean).join(' ') },
  { id: 'status', header: 'Status', accessor: 'Status', cell: row => <StatusBadge status={row.Status} /> },
  { id: 'urgency', header: 'Urgency', accessor: 'Urgency' },
];
function exportRows(rows, columns) {
  const escape = value => {
    const raw = String(value ?? '');
    return '"' + (/^\s*[=+@-]/.test(raw) ? "'" : '') + raw.replaceAll('"','""') + '"';
  };
  const csv = [columns.map(c => c.header), ...rows.map(row => columns.map(c => typeof c.accessor === 'string' ? row[c.accessor] : c.accessor(row)))].map(line => line.map(escape).join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob(['\ufeff', csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a'); link.href = url; link.download = 'workshop-bookings.csv'; link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export function DispatchTable({ rows, onInspect, onAssign, onAccept, onReject, onRefresh, acceptingId, loading, error }) {
  const [selected, setSelected] = useState(new Set());
  const [hidden, setHidden] = useState([]);
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const data = rows.map(row => ({ ...row, key: row.Request_ID || row.id }));
  const picked = data.filter(row => selected.has(row.key));
  const pending = picked.filter(row => row.Status === 'Pending Approval');
  const columns = fields.filter(c => !hidden.includes(c.id)).map(c => ({ ...c, sortable: true }));
  async function acceptSelected() {
    setBusy(true);
    const results = await Promise.allSettled(pending.map(row => requestApi.accept(row.key)));
    const failures = pending.filter((_, i) => results[i].status === 'rejected');
    setSelected(new Set(failures.map(row => row.key)));
    if (failures.length) toast.error(failures.length + ' appointments could not be accepted. Review their current status.');
    if (failures.length < pending.length) toast.success((pending.length-failures.length) + ' appointments accepted.');
    setConfirm(false); setBusy(false); onRefresh();
  }
  return <div className="space-y-3" data-testid="dispatch-table">
    <div className="flex flex-wrap items-start justify-between gap-2">
      <details className="rounded-control border border-edge bg-surface-raised px-3"><summary className="flex min-h-11 cursor-pointer items-center text-sm font-semibold">Visible columns</summary><div className="grid gap-1 pb-2">{fields.filter(c => c.id !== 'order').map(c => <Checkbox key={c.id} label={c.header} checked={!hidden.includes(c.id)} onChange={() => setHidden(prev => prev.includes(c.id) ? prev.filter(id => id !== c.id) : [...prev,c.id])} />)}</div></details>
      <div className="flex flex-wrap gap-2"><Button size="sm" variant="outline" disabled={!data.length} onClick={() => exportRows(picked.length ? picked : data, columns)}>{picked.length ? 'Export selected ('+picked.length+')' : 'Export CSV'}</Button>{pending.length > 0 && <Button size="sm" onClick={() => setConfirm(true)}>Accept selected ({pending.length})</Button>}</div>
    </div>
    <DataTable columns={[...columns,{ id:'actions', header:'Actions', cell: row => <div className="flex flex-wrap justify-end gap-1"><Button size="sm" variant="outline" onClick={() => onInspect(row)}>Inspect</Button>{row.Status === 'Pending Approval' && <><Button size="sm" isLoading={acceptingId === row.key} onClick={() => onAccept(row)}>Accept Slot</Button><Button size="sm" variant="ghost" onClick={() => onReject(row)}>Reject</Button></>}{row.Status === 'Accepted' && <Button size="sm" onClick={() => onAssign(row)}>Assign Mechanic</Button>}</div> }]} data={data} keyField="key" label="Workshop bookings" searchable={false} loading={loading} selected={selected} onSelect={setSelected} emptyMessage="No matching appointments" error={error} onRetry={onRefresh} />
    <ConfirmModal isOpen={confirm} onClose={() => { if (!busy) setConfirm(false); }} title="Accept selected appointments?" message={'Confirm '+pending.length+' slots and notify their customers.'} confirmText="Accept appointments" isLoading={busy} onConfirm={acceptSelected} />
  </div>;
}
