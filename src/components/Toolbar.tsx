import { useRef } from 'react';
import { Download, Plus, Search, Upload } from 'lucide-react';
import { WORK_TYPES } from '../types';
import type { Filters } from '../lib/jobs';

interface ToolbarProps {
  filters: Filters;
  onFiltersChange: (f: Filters) => void;
  onAdd: () => void;
  onExport: () => void;
  onImport: (file: File) => void;
}

export function Toolbar({ filters, onFiltersChange, onAdd, onExport, onImport }: ToolbarProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const options = ['all', ...WORK_TYPES] as const;

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <label className="relative flex-1 sm:max-w-sm">
        <span className="sr-only">Search jobs</span>
        <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden />
        <input
          type="search"
          value={filters.query}
          onChange={(e) => onFiltersChange({ ...filters, query: e.target.value })}
          placeholder="Search company, role, notes…"
          className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-sky-500 focus:ring-4 focus:ring-sky-500/15 dark:border-slate-800 dark:bg-slate-900"
        />
      </label>

      <div role="radiogroup" aria-label="Filter by work type" className="flex rounded-xl border border-slate-200 bg-white p-1 text-sm dark:border-slate-800 dark:bg-slate-900">
        {options.map((o) => {
          const active = filters.workType === o;
          return (
            <button
              key={o}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onFiltersChange({ ...filters, workType: o })}
              className={`flex-1 whitespace-nowrap rounded-lg px-3 py-1.5 font-medium transition ${
                active ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900' : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              {o === 'all' ? 'All' : o}
            </button>
          );
        })}
      </div>

      <div className="flex gap-2 sm:ml-auto">
        <button type="button" onClick={onExport} className="btn-secondary" title="Download your data as JSON">
          <Download size={16} aria-hidden /> <span className="hidden md:inline">Export</span>
          <span className="sr-only md:hidden">Export</span>
        </button>
        <button type="button" onClick={() => fileRef.current?.click()} className="btn-secondary" title="Load data from a JSON file">
          <Upload size={16} aria-hidden /> <span className="hidden md:inline">Import</span>
          <span className="sr-only md:hidden">Import</span>
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onImport(file);
            e.target.value = '';
          }}
        />
        <button type="button" onClick={onAdd} className="btn-primary flex-1 sm:flex-none">
          <Plus size={16} aria-hidden /> Add job
        </button>
      </div>
    </div>
  );
}
