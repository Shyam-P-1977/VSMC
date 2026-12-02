import { useState } from 'react';
import { Building2, Car, CircleHelp, Wrench } from 'lucide-react';
import toast from 'react-hot-toast';
import {
  Accordion, Avatar, Badge, Breadcrumbs, Button, Card, Carousel, Checkbox, Combobox, ConfirmModal,
  DataTable, Drawer, Dropdown, EmptyState, ErrorState, FileDropzone, IconButton, Input, Modal,
  NumberPlate, PageHeader, Pagination, Select, Skeleton, StatCard, StatusPill, Stepper, Switch,
  Tabs, Textarea, Timeline, Tooltip,
} from '../shared/ui';
import { useTheme } from '../app/context/ThemeContext';

const options = [{ value: 'car', label: 'Passenger car' }, { value: 'bike', label: 'Motorcycle' }, { value: 'van', label: 'Commercial van', disabled: true }];
const statuses = ['Pending Approval', 'Accepted', 'Assigned', 'In Progress', 'Awaiting Parts', 'Completed', 'Cancelled', 'Rejected', 'Paid', 'Unpaid'];
const rows = [{ id: 1, name: 'Engine diagnostics', status: 'Completed' }, { id: 2, name: 'Brake inspection', status: 'Pending Approval' }, { id: 3, name: 'Battery repair', status: 'Awaiting Parts' }];
const columns = [
  { header: 'Work order', accessor: 'name', sortable: true },
  { header: 'Status', accessor: 'status', sortable: true, cell: row => <StatusPill status={row.status} /> },
];

function Group({ title, children }) {
  return <Card as="section" className="space-y-4"><h2 className="text-lg font-bold">{title}</h2>{children}</Card>;
}

export function DesignSystem() {
  const { preference, setPreference } = useTheme();
  const [overlay, setOverlay] = useState('');
  const [vehicle, setVehicle] = useState('');
  const [checked, setChecked] = useState(false);
  const [page, setPage] = useState(1);
  const [step, setStep] = useState(2);
  const [tab, setTab] = useState('active');
  const [files, setFiles] = useState([]);
  const [selected, setSelected] = useState(new Set());
  const close = () => setOverlay('');

  return (
    <main data-testid="design-system" className="mx-auto max-w-6xl px-page-gutter py-8">
      <Breadcrumbs className="mb-5" items={[{ label: 'Home', to: '/' }, { label: 'Design system' }]} />
      <PageHeader title="Design system" description="VSCMS components and interaction states.">
        <Select label="Appearance" value={preference} onChange={event => setPreference(event.target.value)} options={['system', 'light', 'dark'].map(value => ({ value, label: value[0].toUpperCase() + value.slice(1) }))} />
      </PageHeader>
      <div className="grid gap-4 lg:grid-cols-2">
        <Group title="Actions and overlays">
          <div className="flex flex-wrap gap-2">{['primary', 'teal', 'outline', 'secondary', 'danger', 'ghost'].map(variant => <Button key={variant} variant={variant}>{variant}</Button>)}<Button isLoading>Loading</Button><Button disabled>Disabled</Button><Tooltip label="Workshop help"><IconButton label="Help" icon={CircleHelp} /></Tooltip></div>
          <div className="flex flex-wrap gap-2">{['Modal', 'Drawer', 'Confirm'].map(label => <Button key={label} variant="outline" onClick={() => setOverlay(label)}>{label}</Button>)}<Dropdown label="Actions" items={[{ label: 'Show toast', onSelect: () => toast.success('Booking saved') }, { label: 'Show error toast', onSelect: () => toast.error('Request failed') }, { label: 'Unavailable', disabled: true }]} /></div>
        </Group>
        <Group title="Fields">
          <div className="grid gap-3 sm:grid-cols-2"><Input label="Registration" icon={Car} helperText="Enter the plate without spaces." /><Input label="Email" type="email" error="Enter a valid email." /><Select label="Vehicle class" options={options} /><Combobox label="Search vehicle class" options={options} value={vehicle} onChange={setVehicle} /><Input label="Disabled field" value="INV-0042" disabled readOnly /><Textarea label="Repair notes" rows={2} maxLength={200} /></div>
          <div className="flex flex-wrap gap-4"><Checkbox label="Select booking" checked={checked} onChange={event => setChecked(event.target.checked)} /><Switch label="Send updates" defaultChecked /><Switch label="Unavailable" disabled /></div>
        </Group>
        <Group title="Identity and status"><div className="flex flex-wrap items-center gap-2"><Avatar name="Aarav Shah" /><Badge icon={Building2}>VSCMS Pune</Badge><NumberPlate registrationNumber="MH12AB1234" /></div><div className="flex flex-wrap gap-2">{statuses.map(status => <StatusPill key={status} status={status} />)}</div></Group>
        <Group title="Dashboard and progress">
          <StatCard title="Booked today" value="28" trend="+4" subtitle="vs. yesterday" icon={Wrench} />
          <Stepper steps={[{ title: 'Vehicle' }, { title: 'Diagnosis' }, { title: 'Review' }]} currentStep={step} onStepClick={setStep} />
          <Timeline events={[{ Status: 'Assigned', Note: 'Mechanic assigned' }, { Status: 'In Progress', Note: 'Diagnostic check underway' }]} />
        </Group>
        <Group title="Table and navigation">
          <Tabs activeTab={tab} onChange={setTab} tabs={[{ id: 'active', label: 'Active' }, { id: 'all', label: 'All', count: 3 }, { id: 'disabled', label: 'Disabled', disabled: true }]} />
          <DataTable columns={columns} data={tab === 'all' ? rows : rows.slice(1)} selected={selected} onSelect={setSelected} pageSize={2} />
          <Pagination page={page} total={3} onChange={setPage} />
        </Group>
        <Group title="Feedback and attachments">
          <Skeleton className="h-9 w-32" /><EmptyState title="No appointments yet" description="New requests will appear here." />
          <ErrorState title="Appointments unavailable" description="There was a problem loading this list." onRetry={() => toast('Retry requested')} />
          <FileDropzone files={files} onChange={setFiles} />
        </Group>
        <Group title="Disclosure">
          <Accordion items={[{ title: 'How do I book a workshop?', content: 'Choose a center and available time.' }]} />
          <Carousel items={[{ quote: 'The estimate made planning easy.', name: 'Aarav', role: 'Customer' }]} />
        </Group>
      </div>
      <Modal isOpen={overlay === 'Modal'} title="Service details" onClose={close} testId="design-system-modal"><Input label="Service name" defaultValue="Wheel alignment" /></Modal>
      <Drawer isOpen={overlay === 'Drawer'} title="Work order" onClose={close}><Timeline events={[{ Status: 'Assigned', Note: 'Mechanic is ready' }]} /></Drawer>
      <ConfirmModal isOpen={overlay === 'Confirm'} title="Cancel appointment?" onClose={close} onConfirm={close} isDanger />
    </main>
  );
}
