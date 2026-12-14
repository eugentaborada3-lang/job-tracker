import { useDraggable } from '@dnd-kit/core';
import { CalendarDays, ExternalLink, GripVertical, MapPin, Pencil, Trash2, Wallet } from 'lucide-react';
import type { Job } from '../types';
import { daysAgo } from '../lib/jobs';

interface JobCardProps {
  job: Job;
  onEdit?: (job: Job) => void;
  onDelete?: (job: Job) => void;
  /** Rendered inside the DragOverlay while dragging */
  overlay?: boolean;
}

const WORK_TYPE_STYLE: Record<Job['workType'], string> = {
  Remote: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300',
  Hybrid: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300',
  'On-site': 'bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-300',
};

export function JobCard({ job, onEdit, onDelete, overlay }: JobCardProps) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: job.id, disabled: overlay });

  return (
    <article
      ref={overlay ? undefined : setNodeRef}
      className={`group relative rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm transition dark:border-slate-700/70 dark:bg-slate-800 ${
        overlay ? 'rotate-2 cursor-grabbing shadow-xl ring-2 ring-sky-500/40' : 'hover:border-slate-300 hover:shadow-md dark:hover:border-slate-600'
      } ${isDragging ? 'opacity-40' : ''}`}
    >
      <div className="flex items-start gap-2">
        <button
          type="button"
          className="-ml-1 mt-0.5 cursor-grab touch-none rounded p-0.5 text-slate-300 hover:text-slate-500 active:cursor-grabbing dark:text-slate-600 dark:hover:text-slate-400"
          aria-label={`Drag ${job.company}, ${job.role}. Press space to pick up, arrow keys to move.`}
          {...listeners}
          {...attributes}
        >
          <GripVertical size={16} />
        </button>
        <div className="min-w-0 flex-1">
          <h3 className="break-words font-semibold leading-snug text-slate-900 dark:text-white">{job.company}</h3>
          <p className="mt-0.5 break-words text-sm leading-snug text-slate-600 dark:text-slate-300">{job.role}</p>
        </div>
        {!overlay && (
          <div className="flex gap-0.5 opacity-100 transition sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
            <button
              type="button"
              onClick={() => onEdit?.(job)}
              className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-700 dark:hover:text-slate-200"
              aria-label={`Edit ${job.company}`}
            >
              <Pencil size={14} />
            </button>
            <button
              type="button"
              onClick={() => onDelete?.(job)}
              className="rounded-md p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
              aria-label={`Delete ${job.company}`}
            >
              <Trash2 size={14} />
            </button>
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs">
        <span className={`rounded-md px-1.5 py-0.5 font-medium ${WORK_TYPE_STYLE[job.workType]}`}>{job.workType}</span>
        {job.location && (
          <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
            <MapPin size={12} aria-hidden /> {job.location}
          </span>
        )}
      </div>

      {(job.salary || job.appliedDate) && (
        <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
          {job.salary && (
            <span className="inline-flex items-center gap-1">
              <Wallet size={12} aria-hidden /> {job.salary}
            </span>
          )}
          {job.appliedDate && (
            <span className="inline-flex items-center gap-1" title={job.appliedDate}>
              <CalendarDays size={12} aria-hidden /> Applied {daysAgo(job.appliedDate)}
            </span>
          )}
        </div>
      )}

      {job.notes && (
        <p className="mt-2.5 line-clamp-2 rounded-lg bg-slate-50 px-2.5 py-1.5 text-xs text-slate-600 dark:bg-slate-900/60 dark:text-slate-400">
          {job.notes}
        </p>
      )}

      {job.url && !overlay && (
        <a
          href={job.url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2.5 inline-flex items-center gap-1 text-xs font-medium text-sky-600 hover:underline dark:text-sky-400"
        >
          Job post <ExternalLink size={11} aria-hidden />
        </a>
      )}
    </article>
  );
}
