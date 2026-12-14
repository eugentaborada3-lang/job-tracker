import { useEffect, useMemo, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { useJobs } from './hooks/useJobs';
import { useTheme } from './hooks/useTheme';
import { computeStats, countFollowUpsDue, filterJobs, parseImport, type Filters } from './lib/jobs';
import { sampleJobs } from './lib/sampleData';
import type { Job, JobInput } from './types';
import { Board } from './components/Board';
import { JobFormModal } from './components/JobFormModal';
import { StatsBar } from './components/StatsBar';
import { Toolbar } from './components/Toolbar';

interface Toast {
  message: string;
  undo?: () => void;
}

export default function App() {
  const { jobs, addJob, updateJob, moveJob, deleteJob, replaceAll } = useJobs();
  const { theme, toggle } = useTheme();
  const [filters, setFilters] = useState<Filters>({ query: '', workType: 'all' });
  const [modal, setModal] = useState<{ open: boolean; job: Job | null }>({ open: false, job: null });
  const [toast, setToast] = useState<Toast | null>(null);

  const visible = useMemo(() => filterJobs(jobs, filters), [jobs, filters]);
  const stats = useMemo(() => computeStats(jobs), [jobs]);
  const followUpsDue = useMemo(() => countFollowUpsDue(jobs), [jobs]);
  const isFiltered = filters.query.trim() !== '' || filters.workType !== 'all';

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 5000);
    return () => clearTimeout(t);
  }, [toast]);

  const handleSave = (input: JobInput) => {
    if (modal.job) {
      updateJob(modal.job.id, input);
      setToast({ message: `Updated ${input.company}` });
    } else {
      addJob(input);
      setToast({ message: `Added ${input.company}` });
    }
    setModal({ open: false, job: null });
  };

  const handleDelete = (job: Job) => {
    const snapshot = jobs;
    deleteJob(job.id);
    setToast({ message: `Deleted ${job.company}`, undo: () => replaceAll(snapshot) });
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(jobs, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `job-tracker-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const handleImport = async (file: File) => {
    try {
      const imported = parseImport(await file.text());
      if (!window.confirm(`Replace your ${jobs.length} jobs with ${imported.length} from "${file.name}"?`)) return;
      const snapshot = jobs;
      replaceAll(imported);
      setToast({ message: `Imported ${imported.length} jobs`, undo: () => replaceAll(snapshot) });
    } catch (err) {
      setToast({ message: `Import failed: ${err instanceof Error ? err.message : 'invalid file'}` });
    }
  };

  const resetTo = (next: Job[], message: string) => {
    const snapshot = jobs;
    replaceAll(next);
    setToast({ message, undo: () => replaceAll(snapshot) });
  };

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-slate-50/80 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/80">
        <div className="mx-auto flex h-16 max-w-[1400px] items-center gap-3 px-4 sm:px-6">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-sky-500 to-violet-500 text-sm font-bold text-white shadow-md shadow-sky-500/20">
            JT
          </div>
          <div className="leading-tight">
            <h1 className="font-semibold">Job Tracker</h1>
            <p className="hidden text-xs text-slate-500 sm:block dark:text-slate-400">Organize your job search in one board</p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <a
              href="https://github.com/eugentaborada3-lang/job-tracker"
              target="_blank"
              rel="noopener noreferrer"
              className="icon-btn"
              aria-label="Source code on GitHub"
            >
              <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden>
                <path d="M12 .5a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2.1c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1.1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.7-.3-5.5-1.3-5.5-5.9 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0C17.3 4.7 18.3 5 18.3 5c.7 1.7.2 2.9.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .5z" />
              </svg>
            </a>
            <button type="button" onClick={toggle} className="icon-btn" aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}>
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto flex max-w-[1400px] flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8">
        <StatsBar stats={stats} followUpsDue={followUpsDue} />
        <Toolbar
          filters={filters}
          onFiltersChange={setFilters}
          onAdd={() => setModal({ open: true, job: null })}
          onExport={handleExport}
          onImport={handleImport}
        />
        {isFiltered && (
          <p className="-mt-2 text-sm text-slate-500 dark:text-slate-400" aria-live="polite">
            Showing {visible.length} of {jobs.length} jobs.{' '}
            <button type="button" className="font-medium text-sky-600 hover:underline dark:text-sky-400" onClick={() => setFilters({ query: '', workType: 'all' })}>
              Clear filters
            </button>
          </p>
        )}
        <Board jobs={visible} onMove={moveJob} onEdit={(job) => setModal({ open: true, job })} onDelete={handleDelete} />
      </main>

      <footer className="mx-auto flex max-w-[1400px] flex-col items-center justify-between gap-3 px-4 pb-10 text-xs text-slate-500 sm:flex-row sm:px-6 dark:text-slate-400">
        <p>
          Built by{' '}
          <a className="font-medium text-slate-700 hover:underline dark:text-slate-200" href="https://eugentaborada3-lang.github.io" target="_blank" rel="noopener noreferrer">
            Eugen Taborada
          </a>{' '}
          · React, TypeScript &amp; Tailwind · Your data stays in this browser.
        </p>
        <div className="flex gap-4">
          <button type="button" className="hover:text-slate-900 dark:hover:text-white" onClick={() => resetTo(sampleJobs(), 'Loaded demo data')}>
            Load demo data
          </button>
          <button
            type="button"
            className="hover:text-rose-600"
            onClick={() => window.confirm('Delete all jobs? You can undo right after.') && resetTo([], 'Cleared all jobs')}
          >
            Clear all
          </button>
        </div>
      </footer>

      <JobFormModal open={modal.open} job={modal.job} onClose={() => setModal({ open: false, job: null })} onSave={handleSave} />

      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-5 z-50 flex justify-center px-4">
        {toast && (
          <div className="toast pointer-events-auto flex items-center gap-4 rounded-xl bg-slate-900 px-4 py-3 text-sm text-white shadow-2xl dark:bg-white dark:text-slate-900">
            <span>{toast.message}</span>
            {toast.undo && (
              <button
                type="button"
                className="font-semibold text-sky-400 hover:underline dark:text-sky-600"
                onClick={() => {
                  toast.undo?.();
                  setToast(null);
                }}
              >
                Undo
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
