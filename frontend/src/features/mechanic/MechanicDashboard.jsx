import { JobQueue } from './workbench/JobQueue';
import { JobDiagnosis } from './workbench/JobDiagnosis';
import { JobStatusControls } from './workbench/JobStatusControls';
import { JobParts } from './workbench/JobParts';
import { JobLabour } from './workbench/JobLabour';
import { CompletionChecklist } from './workbench/CompletionChecklist';
import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import {
  Wrench, Clock, CheckCircle2, AlertTriangle, User,
  Plus, Trash2, ArrowRight, Eye, ShieldAlert, Sparkles, Check, Search
} from 'lucide-react';
import { DashboardLayout } from '../../app/layouts/DashboardLayout';
import {
  Card, StatCard, Button, Badge, StatusBadge, Drawer,
  Input, Select, Textarea, NumberPlate, EmptyState, Skeleton
} from '../../shared/ui';
import { requestApi, mechanicApi, inventoryApi } from '../../api';

export function MechanicDashboard() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('ALL');

  // Job Detail Drawer state
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [jobDetailLoading, setJobDetailLoading] = useState(false);

  // Available spare parts and grouped options
  const [spareParts, setSpareParts] = useState([]);
  const [jobPartsOptions, setJobPartsOptions] = useState(null);
  const [partSearch, setPartSearch] = useState('');

  // Forms inside drawer
  const [partId, setPartId] = useState('');
  const [partQty, setPartQty] = useState(1);
  const [addingPart, setAddingPart] = useState(false);

  const [labourDesc, setLabourDesc] = useState('');
  const [labourHours, setLabourHours] = useState('1.5');
  const [labourRate, setLabourRate] = useState('500');
  const [labourNotes, setLabourNotes] = useState('');
  const [addingLabour, setAddingLabour] = useState(false);

  const [noPartsUsed, setNoPartsUsed] = useState(false);
  const [completing, setCompleting] = useState(false);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const res = await requestApi.list();
      setJobs(res.requests || []);
    } catch {
      toast.error('Failed to load assigned jobs');
    } finally {
      setLoading(false);
    }
  };

  const fetchParts = async () => {
    try {
      const res = await inventoryApi.list();
      setSpareParts(res.parts || []);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    fetchJobs();
    fetchParts();
  }, []);

  const handleOpenJobDrawer = async (job) => {
    try {
      setJobDetailLoading(true);
      setDrawerOpen(true);
      setPartSearch('');
      setPartId('');
      setPartQty(1);
      const [res, partsRes] = await Promise.all([
        requestApi.getById(job.Request_ID),
        inventoryApi.getMechanicJobOptions(job.Request_ID).catch(() => null)
      ]);
      setSelectedJob(res.request);
      if (partsRes) {
        setJobPartsOptions(partsRes);
        setSpareParts(partsRes.parts || []);
      }
    } catch {
      toast.error('Failed to load job details');
    } finally {
      setJobDetailLoading(false);
    }
  };

  const handleUpdateStatus = async (nextStatus) => {
    if (!selectedJob) return;
    try {
      await mechanicApi.updateStatus(selectedJob.Request_ID, nextStatus, `Updated to ${nextStatus} by technician`);
      toast.success(`Job status changed to ${nextStatus}`);
      const refreshed = await requestApi.getById(selectedJob.Request_ID);
      setSelectedJob(refreshed.request);
      fetchJobs();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update status');
    }
  };

  const handleAddPart = async (e) => {
    e.preventDefault();
    if (!partId) {
      toast.error('Please select a spare part');
      return;
    }

    const chosenPart = spareParts.find(p => String(p.Part_ID || p.id) === String(partId));
    if (chosenPart && (chosenPart.Quantity_In_Stock ?? chosenPart.quantity ?? 0) === 0) {
      toast.error('Selected part is out of stock');
      return;
    }
    if (chosenPart && Number(partQty) > (chosenPart.Quantity_In_Stock ?? chosenPart.quantity ?? 0)) {
      toast.error(`Requested quantity (${partQty}) exceeds available stock (${chosenPart.Quantity_In_Stock ?? chosenPart.quantity})`);
      return;
    }

    try {
      setAddingPart(true);
      await mechanicApi.logPart(selectedJob.Request_ID, Number(partId), Number(partQty));
      toast.success('Part added to job and stock deducted');
      setPartId('');
      setPartQty(1);
      const [refreshed, partsRes] = await Promise.all([
        requestApi.getById(selectedJob.Request_ID),
        inventoryApi.getMechanicJobOptions(selectedJob.Request_ID).catch(() => null)
      ]);
      setSelectedJob(refreshed.request);
      if (partsRes) {
        setJobPartsOptions(partsRes);
        setSpareParts(partsRes.parts || []);
      }
      fetchJobs();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Stock deduction failed');
      // If shortage, refresh to see status change
      if (err.response?.data?.code === 'INSUFFICIENT_STOCK') {
        const refreshed = await requestApi.getById(selectedJob.Request_ID);
        setSelectedJob(refreshed.request);
        fetchJobs();
      }
    } finally {
      setAddingPart(false);
    }
  };

  const handleRemovePart = async (partUsedId) => {
    try {
      await mechanicApi.removePart(selectedJob.Request_ID, partUsedId);
      toast.success('Part removed and stock replenished');
      const [refreshed, partsRes] = await Promise.all([
        requestApi.getById(selectedJob.Request_ID),
        inventoryApi.getMechanicJobOptions(selectedJob.Request_ID).catch(() => null)
      ]);
      setSelectedJob(refreshed.request);
      if (partsRes) {
        setJobPartsOptions(partsRes);
        setSpareParts(partsRes.parts || []);
      }
      fetchJobs();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to remove part');
    }
  };

  const handleAddLabour = async (e) => {
    e.preventDefault();
    if (!labourDesc.trim() || !labourHours) {
      toast.error('Description and hours are required');
      return;
    }
    try {
      setAddingLabour(true);
      await mechanicApi.logLabour(selectedJob.Request_ID, {
        description: labourDesc,
        hours: Number(labourHours),
        rate_per_hour: Number(labourRate),
        repair_notes: labourNotes
      });
      toast.success('Labour hours recorded successfully');
      setLabourDesc('');
      setLabourNotes('');
      const refreshed = await requestApi.getById(selectedJob.Request_ID);
      setSelectedJob(refreshed.request);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to log labour');
    } finally {
      setAddingLabour(false);
    }
  };

  const handleCompleteJob = async () => {
    if (!selectedJob) return;

    if (!selectedJob.Labour_Entries || selectedJob.Labour_Entries.length === 0) {
      toast.error('At least one labour entry must be logged before completing.');
      return;
    }

    if (!noPartsUsed && (!selectedJob.Parts_Used || selectedJob.Parts_Used.length === 0)) {
      toast.error('Parts must be recorded or check "No parts used" confirmation.');
      return;
    }

    try {
      setCompleting(true);
      const res = await mechanicApi.completeJob(selectedJob.Request_ID, {
        no_parts_used: noPartsUsed,
        discount: 0.0
      });
      toast.success(`Job completed! Invoice ${res.invoice?.Invoice_Number} generated.`);
      setDrawerOpen(false);
      fetchJobs();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Could not complete job');
    } finally {
      setCompleting(false);
    }
  };

  // Grouping and filtering
  const activeJobs = jobs.filter(j => ['Assigned', 'In Progress', 'Awaiting Parts'].includes(j.Status));
  const completedJobs = jobs.filter(j => j.Status === 'Completed');

  const filteredJobs = activeTab === 'ALL'
    ? jobs
    : activeTab === 'ACTIVE'
    ? activeJobs
    : jobs.filter(j => j.Status === activeTab);

  return (
    <DashboardLayout
      title="Mechanic Workbench"
      subtitle="Execute authorized work orders, manage spare parts consumption, and complete inspections"
    >
      <JobQueue
          jobs={jobs}
          loading={loading}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          handleOpenJobDrawer={handleOpenJobDrawer}
          activeJobs={activeJobs}
          completedJobs={completedJobs}
          filteredJobs={filteredJobs}
        />

      {/* MECHANIC JOB DETAIL DRAWER */}
      <Drawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        width="max-w-2xl"
        title={selectedJob ? `Job #${selectedJob.Request_ID} Workbench` : "Job Detail"}
        subtitle={selectedJob ? `${selectedJob.Vehicle?.Make} ${selectedJob.Vehicle?.Model} (${selectedJob.Vehicle?.Registration_Number})` : ""}
      >
        {selectedJob && (
          <div className="space-y-6 pb-8">
            {/* Customer & Vehicle Card */}
            <div className="p-4 rounded-2xl bg-teal-900 text-white flex items-center justify-between">
              <div>
                <p className="text-xs text-teal-300 font-bold uppercase tracking-wider">Vehicle in Bay</p>
                <h4 className="text-lg font-bold">{selectedJob.Vehicle?.Make} {selectedJob.Vehicle?.Model} ({selectedJob.Vehicle?.Year})</h4>
                <p className="text-xs text-teal-200 mt-1">
                  Customer: {selectedJob.Customer_Name} • {selectedJob.Customer_Phone}
                </p>
              </div>
              <StatusBadge status={selectedJob.Status} />
            </div>

            {/* Reported Problem Card (Symptoms, Urgency, Photos) */}
            <JobDiagnosis
          selectedJob={selectedJob}
        />

            {/* LEGAL STATUS ACTION CONTROLS */}
            <JobStatusControls
          selectedJob={selectedJob}
          handleUpdateStatus={handleUpdateStatus}
        />

            {/* PARTS USED MANAGER */}
            <JobParts
          selectedJob={selectedJob}
          spareParts={spareParts}
          jobPartsOptions={jobPartsOptions}
          partSearch={partSearch}
          setPartSearch={setPartSearch}
          partId={partId}
          setPartId={setPartId}
          partQty={partQty}
          setPartQty={setPartQty}
          addingPart={addingPart}
          handleAddPart={handleAddPart}
          handleRemovePart={handleRemovePart}
        />

            {/* LABOUR HOURS & NOTES MANAGER */}
            <JobLabour
          selectedJob={selectedJob}
          labourDesc={labourDesc}
          setLabourDesc={setLabourDesc}
          labourHours={labourHours}
          setLabourHours={setLabourHours}
          labourRate={labourRate}
          setLabourRate={setLabourRate}
          labourNotes={labourNotes}
          setLabourNotes={setLabourNotes}
          addingLabour={addingLabour}
          handleAddLabour={handleAddLabour}
        />

            {/* COMPLETION TRIGGER SECTION */}
            {selectedJob.Status !== 'Completed' && (
              <CompletionChecklist
          selectedJob={selectedJob}
          noPartsUsed={noPartsUsed}
          setNoPartsUsed={setNoPartsUsed}
          completing={completing}
          handleCompleteJob={handleCompleteJob}
        />
            )}
          </div>
        )}
      </Drawer>
    </DashboardLayout>
  );
}
