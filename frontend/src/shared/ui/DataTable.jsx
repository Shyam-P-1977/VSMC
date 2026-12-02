import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown, Search } from 'lucide-react';
import { Input } from './Input';
import { Checkbox, ErrorState, Pagination } from './Primitives';
import { EmptyState } from './EmptyState';
import { TableSkeleton } from './Skeleton';

function keyFor(column) { return column.id || column.accessor || column.header; }
function valueFor(column, row) {
  return typeof column.accessor === 'function' ? column.accessor(row) : row[column.accessor];
}
function renderCell(column, row) { return column.cell ? column.cell(row) : valueFor(column, row); }

const numericOrder = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

export function DataTable({
  columns = [], data = [], keyField = 'id', searchable = true, searchPlaceholder = 'Search records…',
  pageSize = 10, emptyMessage = 'No records found', label = 'Records', className = '',
  loading, error, onRetry, selected, onSelect, actions, testId,
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sort, setSort] = useState(null);
  const [requestedPage, setPage] = useState(1);
  const filtered = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    const results = term ? data.filter(row => columns.some(column => String(valueFor(column, row) ?? '').toLowerCase().includes(term))) : data;
    const column = sort && columns.find(entry => keyFor(entry) === sort.key);
    return column ? [...results].sort((a, b) => {
      const first = valueFor(column, a);
      const second = valueFor(column, b);
      const comparison = typeof first === 'number' && typeof second === 'number'
        ? first - second : numericOrder.compare(String(first ?? ''), String(second ?? ''));
      return comparison * sort.direction;
    }) : results;
  }, [data, columns, searchTerm, sort]);

  const limit = Math.min(50, Math.max(1, pageSize));
  const total = Math.max(1, Math.ceil(filtered.length / limit));
  const page = Math.min(total, requestedPage);
  const visible = filtered.slice((page - 1) * limit, page * limit);
  const selectable = Boolean(onSelect && selected);
  const pageIds = visible.map(row => row[keyField]);
  const allSelected = pageIds.length > 0 && pageIds.every(id => selected?.has(id));

  function sortBy(column) {
    const key = keyFor(column);
    setSort(previous => ({ key, direction: previous?.key === key && previous.direction === 1 ? -1 : 1 }));
    setPage(1);
  }

  function select(ids, checked) {
    const next = new Set(selected);
    for (const id of ids) {
      if (checked) next.add(id);
      else next.delete(id);
    }
    onSelect(next);
  }

  function selection(row) {
    const id = row[keyField];
    return <Checkbox aria-label={`Select record ${id}`} checked={selected.has(id)} onChange={event => select([id], event.target.checked)} />;
  }

  return (
    <div data-testid={testId} className={`min-w-0 space-y-3 ${className}`}>
      {(searchable || actions) && <div className="flex flex-wrap items-end justify-between gap-2">
        {searchable && <Input aria-label={`Search ${label}`} icon={Search} placeholder={searchPlaceholder} containerClassName="w-full sm:max-w-xs" value={searchTerm} onChange={event => { setSearchTerm(event.target.value); setPage(1); }} />}
        {actions}
      </div>}
      {loading ? <TableSkeleton /> : error ? <ErrorState description={error} onRetry={onRetry} /> : !filtered.length ? <EmptyState title={emptyMessage} description="" /> : <>
        <span role="status" className="sr-only">{filtered.length} matching records</span>
        <div className="ui-panel hidden max-h-[65vh] overflow-auto md:block">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">{label}</caption>
            <thead className="sticky top-0 z-[1] bg-surface-muted text-xs text-muted">
              <tr>
                {selectable && <th scope="col" className="px-3"><Checkbox aria-label="Select all records on this page" checked={allSelected} onChange={event => select(pageIds, event.target.checked)} /></th>}
                {columns.map(column => {
                  const key = keyFor(column);
                  const direction = sort?.key === key ? sort.direction : null;
                  const Icon = direction === 1 ? ArrowUp : direction === -1 ? ArrowDown : ArrowUpDown;
                  return <th key={key} scope="col" aria-sort={column.sortable ? direction === 1 ? 'ascending' : direction === -1 ? 'descending' : 'none' : undefined}
                    className="border-b border-edge px-3 font-semibold">
                    {column.sortable ? <button type="button" onClick={() => sortBy(column)} className="flex min-h-11 items-center gap-1.5 text-left hover:text-content">{column.header}<Icon aria-hidden className="size-3.5 shrink-0" /></button> : <span className="inline-block py-3">{column.header}</span>}
                  </th>;
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-edge">
              {visible.map((row, index) => <tr key={row[keyField] ?? index} className="hover:bg-surface-muted/50">
                {selectable && <td className="px-3">{selection(row)}</td>}
                {columns.map(column => <td key={keyFor(column)} className="break-words px-3 py-2.5 align-middle">{renderCell(column, row)}</td>)}
              </tr>)}
            </tbody>
          </table>
        </div>
        <div className="grid gap-2 md:hidden">
          {visible.map((row, index) => <article key={row[keyField] ?? index} className="ui-panel p-3">
            {selectable && selection(row)}
            <dl className="grid gap-2">
              {columns.map(column => <div key={keyFor(column)} className="grid grid-cols-[minmax(5rem,1fr)_minmax(0,2fr)] items-start gap-2 text-sm"><dt className="text-muted">{column.header}</dt><dd className="min-w-0 break-words text-right">{renderCell(column, row)}</dd></div>)}
            </dl>
          </article>)}
        </div>
        {total > 1 && <Pagination page={page} total={total} onChange={setPage} />}
      </>}
    </div>
  );
}
