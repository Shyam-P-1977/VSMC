import { AlertTriangle, Plus, Search, X } from 'lucide-react';
import { Button } from '../../../shared/ui';

export function StockFilters({
  search, setSearch, selectedCategory, setSelectedCategory, lowStockOnly, setLowStockOnly, handleOpenAdd, CATEGORIES
}) {
  return (
    <div className="bg-surface-raised border border-edge rounded-panel p-4 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-1 items-center gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              placeholder="Search parts by name or SKU (e.g. ENG-001)..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-10 pr-9 py-2 bg-neutral-50 dark:bg-neutral-800/80 border border-edge rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-700 text-content"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <button
            onClick={() => setLowStockOnly(!lowStockOnly)}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
              lowStockOnly
                ? 'bg-amber-500 text-white shadow-sm'
                : 'bg-surface-muted text-muted hover:bg-neutral-200'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            Low Stock Only
          </button>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="primary"
            onClick={handleOpenAdd}
            className="bg-[#065F5B] hover:bg-[#087772] text-white shadow-sm"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            Catalog New Part
          </Button>
        </div>
      </div>

      {/* Category Filter Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-1 scrollbar-thin">
        {CATEGORIES.map(cat => {
          const isActive = selectedCategory.toLowerCase() === cat.toLowerCase();
          return (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                isActive
                  ? 'bg-teal-800 text-white shadow-sm font-bold dark:bg-teal-700'
                  : 'bg-neutral-100 dark:bg-neutral-800/80 text-muted hover:bg-neutral-200 dark:hover:bg-neutral-700'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>
    </div>
  );
}
