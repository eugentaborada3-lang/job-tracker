import { useState } from 'react';
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import { STATUSES, STATUS_META, type Job, type Status } from '../types';
import { groupByStatus } from '../lib/jobs';
import { JobCard } from './JobCard';

interface BoardProps {
  jobs: Job[];
  onMove: (id: string, status: Status) => void;
  onEdit: (job: Job) => void;
  onDelete: (job: Job) => void;
}

export function Board({ jobs, onMove, onEdit, onDelete }: BoardProps) {
  const [activeJob, setActiveJob] = useState<Job | null>(null);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor),
  );
  const columns = groupByStatus(jobs);

  const handleStart = (e: DragStartEvent) => setActiveJob(jobs.find((j) => j.id === e.active.id) ?? null);
  const handleEnd = (e: DragEndEvent) => {
    setActiveJob(null);
    if (e.over) onMove(String(e.active.id), e.over.id as Status);
  };

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleStart}
      onDragEnd={handleEnd}
      onDragCancel={() => setActiveJob(null)}
      accessibility={{
        announcements: {
          onDragStart: ({ active }) => `Picked up ${jobs.find((j) => j.id === active.id)?.company ?? 'job'}.`,
          onDragOver: ({ over }) => (over ? `Over ${STATUS_META[over.id as Status].label}.` : 'Not over a column.'),
          onDragEnd: ({ over }) => (over ? `Moved to ${STATUS_META[over.id as Status].label}.` : 'Dropped.'),
          onDragCancel: () => 'Move cancelled.',
        },
      }}
    >
      <div className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 sm:mx-0 sm:px-0 lg:grid lg:grid-cols-5 lg:overflow-visible">
        {STATUSES.map((status) => (
          <Column key={status} status={status} jobs={columns[status]} onEdit={onEdit} onDelete={onDelete} />
        ))}
      </div>
      <DragOverlay dropAnimation={{ duration: 180, easing: 'cubic-bezier(0.2, 0, 0, 1)' }}>
        {activeJob ? <JobCard job={activeJob} overlay /> : null}
      </DragOverlay>
    </DndContext>
  );
}

interface ColumnProps {
  status: Status;
  jobs: Job[];
  onEdit: (job: Job) => void;
  onDelete: (job: Job) => void;
}

function Column({ status, jobs, onEdit, onDelete }: ColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: status });
  const meta = STATUS_META[status];

  return (
    <section
      ref={setNodeRef}
      aria-label={`${meta.label} column, ${jobs.length} jobs`}
      className={`flex min-h-[420px] w-[78vw] shrink-0 snap-start flex-col rounded-2xl border p-3 transition-colors sm:w-72 lg:w-auto ${
        isOver
          ? `border-transparent bg-white ring-2 ${meta.ring} dark:bg-slate-800/80`
          : 'border-slate-200 bg-slate-100/70 dark:border-slate-800 dark:bg-slate-900/60'
      }`}
    >
      <header className="mb-3 flex items-center gap-2 px-1">
        <span className={`h-2.5 w-2.5 rounded-full ${meta.dot}`} aria-hidden />
        <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-200">{meta.label}</h2>
        <span className="ml-auto rounded-full bg-white px-2 py-0.5 text-xs font-medium text-slate-500 shadow-sm dark:bg-slate-800 dark:text-slate-400">
          {jobs.length}
        </span>
      </header>
      <div className="flex flex-1 flex-col gap-2.5">
        {jobs.map((job) => (
          <JobCard key={job.id} job={job} onEdit={onEdit} onDelete={onDelete} />
        ))}
        {jobs.length === 0 && (
          <p className="grid flex-1 place-items-center rounded-xl border-2 border-dashed border-slate-200 p-4 text-center text-xs text-slate-400 dark:border-slate-800 dark:text-slate-500">
            Drop a job here
          </p>
        )}
      </div>
    </section>
  );
}
