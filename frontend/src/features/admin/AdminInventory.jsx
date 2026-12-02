import { StockSummary } from './inventory/StockSummary';
import { StockFilters } from './inventory/StockFilters';
import { StockTable } from './inventory/StockTable';
import { PartEditor } from './inventory/PartEditor';
import { StockAdjustment } from './inventory/StockAdjustment';
import { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Package, RefreshCw, Boxes } from 'lucide-react';
import { DashboardLayout } from '../../app/layouts/DashboardLayout';
import { Card, Button, Modal, Skeleton } from '../../shared/ui';
import { inventoryApi } from '../../api';

const CATEGORIES = [
  'All',
  'Engine & Oils',
  'Brakes',
  'Battery & Electrical',
  'Tyres & Wheels',
  'Suspension & Steering',
  'AC & Cooling',
  'Transmission',
  'Detailing & Consumables'
];

const UNITS = [
  { value: 'piece', label: 'Piece' },
  { value: 'litre', label: 'Litre' },
  { value: 'set', label: 'Set' },
  { value: 'pair', label: 'Pair' },
  { value: 'bottle', label: 'Bottle' },
  { value: 'can', label: 'Can' },
  { value: 'pack', label: 'Pack' },
  { value: 'kit', label: 'Kit' }
];

export function AdminInventory() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [parts, setParts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState(null);
  const [loadingDefaults, setLoadingDefaults] = useState(false);

  // Filters & Controls
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'All');
  const [lowStockOnly, setLowStockOnly] = useState(searchParams.get('filter') === 'low');
  const [sortField, setSortField] = useState('name');
  const [sortDir, setSortDir] = useState('asc');
  const [page, setPage] = useState(1);
  const perPage = 12;

  // Add / Edit Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPartId, setEditingPartId] = useState(null);
  const [formData, setFormData] = useState({
    sku: '',
    name: '',
    category: 'Engine & Oils',
    unit: 'piece',
    price: '',
    quantity: '',
    min_threshold: '5'
  });
  const [saving, setSaving] = useState(false);

  // Adjust Stock Modal
  const [adjustModalOpen, setAdjustModalOpen] = useState(false);
  const [adjustingPart, setAdjustingPart] = useState(null);
  const [adjustType, setAdjustType] = useState('add'); // 'add' | 'deduct'
  const [adjustAmount, setAdjustAmount] = useState('10');
  const [adjustReason, setAdjustReason] = useState('Supplier Stock Replenishment');
  const [adjusting, setAdjusting] = useState(false);

  // Delete Confirm Modal
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deletingPart, setDeletingPart] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Fetch Parts & Summary
  const fetchInventory = async () => {
    try {
      setLoading(true);
      const [partsRes, summaryRes] = await Promise.all([
        inventoryApi.list(),
        inventoryApi.getSummary().catch(() => null)
      ]);
      setParts(partsRes.parts || []);
      if (summaryRes) {
        setSummary(summaryRes);
      }
    } catch (err) {
      toast.error('Failed to load parts inventory');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  // Update URL params when filters change
  useEffect(() => {
    const params = {};
    if (search) params.search = search;
    if (selectedCategory !== 'All') params.category = selectedCategory;
    if (lowStockOnly) params.filter = 'low';
    setSearchParams(params, { replace: true });
    setPage(1); // reset to page 1 on filter change
  }, [search, selectedCategory, lowStockOnly]);

  // Client-side filtering & sorting
  const filteredParts = useMemo(() => {
    return parts.filter(p => {
      // Search filter
      const q = search.trim().toLowerCase();
      if (q) {
        const matchesName = (p.Name || p.name || '').toLowerCase().includes(q);
        const matchesSku = (p.sku || p.SKU || '').toLowerCase().includes(q);
        if (!matchesName && !matchesSku) return false;
      }

      // Category filter
      if (selectedCategory !== 'All') {
        const cat = p.category || p.Category || 'General';
        if (cat.toLowerCase() !== selectedCategory.toLowerCase()) return false;
      }

      // Low stock filter (includes out of stock)
      if (lowStockOnly) {
        const qty = p.Quantity_In_Stock ?? p.quantity ?? 0;
        const thresh = p.Min_Threshold ?? p.min_threshold ?? 5;
        if (qty > thresh) return false;
      }

      return true;
    });
  }, [parts, search, selectedCategory, lowStockOnly]);

  // Sorted parts
  const sortedParts = useMemo(() => {
    return [...filteredParts].sort((a, b) => {
      let valA, valB;
      if (sortField === 'name') {
        valA = (a.Name || a.name || '').toLowerCase();
        valB = (b.Name || b.name || '').toLowerCase();
      } else if (sortField === 'sku') {
        valA = (a.sku || a.SKU || '').toLowerCase();
        valB = (b.sku || b.SKU || '').toLowerCase();
      } else if (sortField === 'category') {
        valA = (a.category || a.Category || '').toLowerCase();
        valB = (b.category || b.Category || '').toLowerCase();
      } else if (sortField === 'price') {
        valA = Number(a.Price ?? a.price ?? 0);
        valB = Number(b.Price ?? b.price ?? 0);
      } else if (sortField === 'quantity') {
        valA = Number(a.Quantity_In_Stock ?? a.quantity ?? 0);
        valB = Number(b.Quantity_In_Stock ?? b.quantity ?? 0);
      } else {
        valA = a.Part_ID || 0;
        valB = b.Part_ID || 0;
      }

      if (valA < valB) return sortDir === 'asc' ? -1 : 1;
      if (valA > valB) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
  }, [filteredParts, sortField, sortDir]);

  // Pagination
  const totalPages = Math.ceil(sortedParts.length / perPage) || 1;
  const paginatedParts = useMemo(() => {
    const start = (page - 1) * perPage;
    return sortedParts.slice(start, start + perPage);
  }, [sortedParts, page, perPage]);

  // Derived KPI metrics
  const kpis = useMemo(() => {
    const totalCount = parts.length;
    let lowCount = 0;
    let outCount = 0;
    let totalStockVal = 0;

    parts.forEach(p => {
      const q = p.Quantity_In_Stock ?? p.quantity ?? 0;
      const t = p.Min_Threshold ?? p.min_threshold ?? 5;
      const price = p.Price ?? p.price ?? 0;
      totalStockVal += price * q;

      if (q === 0) {
        outCount++;
      } else if (q < t) {
        lowCount++;
      }
    });

    return {
      total: summary?.total_parts ?? totalCount,
      low: summary?.low_stock_count ?? lowCount,
      out: summary?.out_of_stock_count ?? outCount,
      stockValue: summary?.stock_value ?? Math.round(totalStockVal)
    };
  }, [parts, summary]);

  // Sort handler
  const handleSort = (field) => {
    if (sortField === field) {
      setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  };

  // Open Add Modal
  const handleOpenAdd = () => {
    setEditingPartId(null);
    setFormData({
      sku: '',
      name: '',
      category: 'Engine & Oils',
      unit: 'piece',
      price: '',
      quantity: '',
      min_threshold: '5'
    });
    setModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEdit = (part) => {
    setEditingPartId(part.Part_ID || part.id);
    setFormData({
      sku: part.sku || part.SKU || '',
      name: part.Name || part.name || '',
      category: part.category || part.Category || 'General',
      unit: part.unit || part.Unit || 'piece',
      price: String(part.Price ?? part.price ?? ''),
      quantity: String(part.Quantity_In_Stock ?? part.quantity ?? ''),
      min_threshold: String(part.Min_Threshold ?? part.min_threshold ?? '5')
    });
    setModalOpen(true);
  };

  // Submit Add / Edit
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || formData.price === '' || formData.quantity === '') {
      toast.error('Part name, unit price, and stock quantity are required');
      return;
    }

    const priceNum = parseFloat(formData.price);
    const qtyNum = parseInt(formData.quantity, 10);
    const minNum = parseInt(formData.min_threshold || 5, 10);

    if (isNaN(priceNum) || priceNum < 0) {
      toast.error('Price cannot be negative');
      return;
    }
    if (isNaN(qtyNum) || qtyNum < 0) {
      toast.error('Quantity cannot be negative');
      return;
    }
    if (isNaN(minNum) || minNum < 0) {
      toast.error('Minimum threshold cannot be negative');
      return;
    }

    try {
      setSaving(true);
      const payload = {
        sku: formData.sku.trim() || undefined,
        name: formData.name.trim(),
        category: formData.category,
        unit: formData.unit,
        price: priceNum,
        quantity: qtyNum,
        min_threshold: minNum
      };

      if (editingPartId) {
        await inventoryApi.update(editingPartId, payload);
        toast.success('Spare part updated successfully');
      } else {
        await inventoryApi.add(payload);
        toast.success('Spare part registered into inventory');
      }
      setModalOpen(false);
      fetchInventory();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to save part');
    } finally {
      setSaving(false);
    }
  };

  // Open Adjust Stock Modal
  const handleOpenAdjust = (part) => {
    setAdjustingPart(part);
    setAdjustType('add');
    setAdjustAmount('10');
    setAdjustReason('Supplier Stock Replenishment');
    setAdjustModalOpen(true);
  };

  // Submit Adjust Stock
  const handleAdjustSubmit = async (e) => {
    e.preventDefault();
    if (!adjustingPart) return;

    const amt = parseInt(adjustAmount, 10);
    if (isNaN(amt) || amt <= 0) {
      toast.error('Please enter a valid positive quantity adjustment');
      return;
    }

    const delta = adjustType === 'add' ? amt : -amt;
    const currentQty = adjustingPart.Quantity_In_Stock ?? adjustingPart.quantity ?? 0;
    if (currentQty + delta < 0) {
      toast.error(`Cannot deduct ${amt} units: only ${currentQty} in stock`);
      return;
    }

    try {
      setAdjusting(true);
      const partId = adjustingPart.Part_ID || adjustingPart.id;
      const res = await inventoryApi.adjust(partId, delta, adjustReason);
      toast.success(res.message || 'Stock level updated');
      setAdjustModalOpen(false);
      fetchInventory();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to adjust stock');
    } finally {
      setAdjusting(false);
    }
  };

  // Open Delete Modal
  const handleOpenDelete = (part) => {
    setDeletingPart(part);
    setDeleteModalOpen(true);
  };

  // Submit Delete
  const handleDeleteSubmit = async () => {
    if (!deletingPart) return;
    try {
      setDeleting(true);
      const partId = deletingPart.Part_ID || deletingPart.id;
      const res = await inventoryApi.delete(partId);
      if (res.soft_deleted) {
        toast.success('Part archived (preserved in past job history)');
      } else {
        toast.success('Spare part deleted successfully');
      }
      setDeleteModalOpen(false);
      fetchInventory();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to delete part');
    } finally {
      setDeleting(false);
    }
  };

  // Load Default Parts Catalog
  const handleLoadDefaults = async () => {
    try {
      setLoadingDefaults(true);
      const res = await inventoryApi.loadDefaults();
      toast.success(`${res.added} default parts added to catalog!`);
      await fetchInventory();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to load default parts catalog');
    } finally {
      setLoadingDefaults(false);
    }
  };

  return (
    <DashboardLayout
      title="Spare Parts Stock"
      subtitle="OEM component catalog, real-time inventory levels, reorder alerts, and stock adjustments"
    >
      <div className="space-y-6">
        {/* KPI Strip */}
        <StockSummary
          lowStockOnly={lowStockOnly}
          setLowStockOnly={setLowStockOnly}
          kpis={kpis}
        />

        {/* Filter Bar & Category Chips */}
        <StockFilters
          search={search}
          setSearch={setSearch}
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
          lowStockOnly={lowStockOnly}
          setLowStockOnly={setLowStockOnly}
          handleOpenAdd={handleOpenAdd}
          CATEGORIES={CATEGORIES}
        />

        {/* Inventory Parts Table or Empty State */}
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4, 5, 6].map(i => <Skeleton key={i} className="h-16 rounded-panel" />)}
          </div>
        ) : parts.length === 0 ? (
          /* Zero parts empty state with yellow CTA */
          <Card className="text-center py-16 px-4 border border-dashed border-edge">
            <div className="w-16 h-16 mx-auto mb-4 rounded-panel bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 flex items-center justify-center text-amber-500">
              <Boxes className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-black text-content">No Parts Cataloged For This Center</h3>
            <p className="text-sm text-neutral-500 max-w-md mx-auto mt-2 mb-6">
              This workshop currently has no spare parts inventory. Bootstrap your workshop immediately with our standard 44-component catalog spanning oils, filters, brakes, batteries, and tyres.
            </p>
            <Button
              variant="primary"
              onClick={handleLoadDefaults}
              isLoading={loadingDefaults}
              className="bg-yellow-signal text-neutral-950 hover:bg-[#ffe033] font-bold px-6 py-3 text-sm shadow-md transition-all inline-flex items-center"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Load Default Parts Catalog
            </Button>
          </Card>
        ) : filteredParts.length === 0 ? (
          /* Filtered empty state */
          <Card className="text-center py-12">
            <Package className="w-12 h-12 text-neutral-300 dark:text-neutral-700 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-content">No Matching Spare Parts</h3>
            <p className="text-sm text-neutral-500 mt-1 mb-4">No parts matched your search and filter criteria.</p>
            <Button
              variant="secondary"
              onClick={() => {
                setSearch('');
                setSelectedCategory('All');
                setLowStockOnly(false);
              }}
            >
              Reset Filters
            </Button>
          </Card>
        ) : (
          <StockTable
          page={page}
          setPage={setPage}
          perPage={perPage}
          sortedParts={sortedParts}
          totalPages={totalPages}
          paginatedParts={paginatedParts}
          handleSort={handleSort}
          handleOpenEdit={handleOpenEdit}
          handleOpenAdjust={handleOpenAdjust}
          handleOpenDelete={handleOpenDelete}
        />
        )}

        {/* Add / Edit Part Modal */}
        <PartEditor
          loading={loading}
          modalOpen={modalOpen}
          setModalOpen={setModalOpen}
          editingPartId={editingPartId}
          formData={formData}
          setFormData={setFormData}
          saving={saving}
          handleSubmit={handleSubmit}
          CATEGORIES={CATEGORIES}
          UNITS={UNITS}
        />

        {/* Adjust Stock Quick Action Modal */}
        <StockAdjustment
          loading={loading}
          adjustModalOpen={adjustModalOpen}
          setAdjustModalOpen={setAdjustModalOpen}
          adjustingPart={adjustingPart}
          adjustType={adjustType}
          setAdjustType={setAdjustType}
          adjustAmount={adjustAmount}
          setAdjustAmount={setAdjustAmount}
          adjustReason={adjustReason}
          setAdjustReason={setAdjustReason}
          adjusting={adjusting}
          handleAdjustSubmit={handleAdjustSubmit}
        />

        {/* Delete Confirmation Modal */}
        <Modal
          isOpen={deleteModalOpen}
          onClose={() => setDeleteModalOpen(false)}
          title={`Remove Part #${deletingPart?.Part_ID || deletingPart?.id}`}
        >
          <div className="space-y-4">
            <p className="text-sm text-muted">
              Are you sure you want to remove <strong className="text-content">{deletingPart?.Name || deletingPart?.name}</strong> from active warehouse inventory?
            </p>
            <p className="text-xs text-neutral-500">
              Note: If this part has been used in past job work orders, it will be safely soft-deleted and archived to preserve invoice and billing records.
            </p>
            <div className="flex justify-end gap-3 pt-3 border-t border-edge">
              <Button type="button" variant="ghost" onClick={() => setDeleteModalOpen(false)}>
                Cancel
              </Button>
              <Button variant="danger" loading={deleting} onClick={handleDeleteSubmit}>
                Confirm Deletion
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </DashboardLayout>
  );
}
