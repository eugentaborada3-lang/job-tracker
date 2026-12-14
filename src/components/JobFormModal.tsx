import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { STATUSES, STATUS_META, WORK_TYPES, type Job, type JobInput } from '../types';
import { toLocalISODate, validateJob, type FormErrors } from '../lib/jobs';

interface JobFormModalProps {
  open: boolean;
  /** Job being edited, or null to add a new one */
  job: Job | null;
  onClose: () => void;
  onSave: (input: JobInput) => void;
}

const EMPTY: JobInput = {
  company: '',
  role: '',
  location: '',
  workType: 'Remote',
  status: 'applied',
  salary: '',
  url: '',
  notes: '',
  appliedDate: '',
  followUpDate: '',
};

function toInput(job: Job | null): JobInput {
  if (!job) return { ...EMPTY, appliedDate: toLocalISODate() };
  const { id: _id, createdAt: _c, updatedAt: _u, ...rest } = job;
  return { ...EMPTY, ...rest, salary: rest.salary ?? '', url: rest.url ?? '', notes: rest.notes ?? '', appliedDate: rest.appliedDate ?? '', followUpDate: rest.followUpDate ?? '' };
}

export function JobFormModal({ open, job, onClose, onSave }: JobFormModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [values, setValues] = useState<JobInput>(EMPTY);
  const [errors, setErrors] = useState<FormErrors>({});
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      setValues(toInput(job));
      setErrors({});
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open, job]);

  const set = <K extends keyof JobInput>(key: K, value: JobInput[K]) => {
    setValues((v) => ({ ...v, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const errs = validateJob(values);
    setErrors(errs);
    if (Object.keys(errs).length) {
      const first = Object.keys(errs)[0];
      dialogRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    onSave(values);
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(e) => e.target === dialogRef.current && onClose()}
      className="m-auto w-[min(560px,calc(100%-2rem))] rounded-2xl border border-slate-200 bg-white p-0 text-slate-900 shadow-2xl backdrop:bg-slate-950/50 backdrop:backdrop-blur-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
    >
      <form onSubmit={submit} noValidate>
        <header className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <h2 id={titleId} className="text-lg font-semibold">
            {job ? 'Edit application' : 'Add application'}
          </h2>
          <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800" aria-label="Close">
            <X size={18} />
          </button>
        </header>

        <div className="grid max-h-[65vh] gap-4 overflow-y-auto px-6 py-5 sm:grid-cols-2">
          <Field label="Company" error={errors.company} required>
            <input name="company" value={values.company} onChange={(e) => set('company', e.target.value)} placeholder="Acme Inc." autoFocus />
          </Field>
          <Field label="Role" error={errors.role} required>
            <input name="role" value={values.role} onChange={(e) => set('role', e.target.value)} placeholder="Junior Developer" />
          </Field>
          <Field label="Location">
            <input name="location" value={values.location} onChange={(e) => set('location', e.target.value)} placeholder="Cebu City" />
          </Field>
          <Field label="Work type">
            <select name="workType" value={values.workType} onChange={(e) => set('workType', e.target.value as JobInput['workType'])}>
              {WORK_TYPES.map((w) => (
                <option key={w}>{w}</option>
              ))}
            </select>
          </Field>
          <Field label="Status">
            <select name="status" value={values.status} onChange={(e) => set('status', e.target.value as JobInput['status'])}>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {STATUS_META[s].label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Date applied">
            <input type="date" name="appliedDate" value={values.appliedDate ?? ''} onChange={(e) => set('appliedDate', e.target.value)} />
          </Field>
          <Field label="Follow-up date" error={errors.followUpDate}>
            <input type="date" name="followUpDate" value={values.followUpDate ?? ''} onChange={(e) => set('followUpDate', e.target.value)} />
          </Field>
          <Field label="Salary">
            <input name="salary" value={values.salary ?? ''} onChange={(e) => set('salary', e.target.value)} placeholder="₱30k–40k / mo" />
          </Field>
          <div className="sm:col-span-2">
            <Field label="Job post link" error={errors.url}>
              <input type="url" name="url" value={values.url ?? ''} onChange={(e) => set('url', e.target.value)} placeholder="https://…" />
            </Field>
          </div>
          <div className="sm:col-span-2">
            <Field label="Notes">
              <textarea name="notes" rows={3} value={values.notes ?? ''} onChange={(e) => set('notes', e.target.value)} placeholder="Interview prep, contacts, next steps…" />
            </Field>
          </div>
        </div>

        <footer className="flex justify-end gap-2 border-t border-slate-200 px-6 py-4 dark:border-slate-800">
          <button type="button" onClick={onClose} className="btn-secondary">
            Cancel
          </button>
          <button type="submit" className="btn-primary">
            {job ? 'Save changes' : 'Add job'}
          </button>
        </footer>
      </form>
    </dialog>
  );
}

function Field({ label, error, required, children }: { label: string; error?: string; required?: boolean; children: ReactNode }) {
  return (
    <label className="field flex flex-col gap-1.5 text-sm">
      <span className="font-medium text-slate-700 dark:text-slate-300">
        {label}
        {required && <span className="text-rose-500"> *</span>}
      </span>
      <span className={error ? 'field-error contents' : 'contents'}>{children}</span>
      {error && (
        <span role="alert" className="text-xs text-rose-600 dark:text-rose-400">
          {error}
        </span>
      )}
    </label>
  );
}
