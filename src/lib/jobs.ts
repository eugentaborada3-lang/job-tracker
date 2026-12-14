import { STATUSES, type Job, type JobInput, type Status, type WorkType } from '../types';

// ---------- State & reducer ----------

export type JobsAction =
  | { type: 'add'; input: JobInput; id: string; now: string }
  | { type: 'update'; id: string; input: JobInput; now: string }
  | { type: 'move'; id: string; status: Status; now: string }
  | { type: 'delete'; id: string }
  | { type: 'replaceAll'; jobs: Job[] };

export function jobsReducer(state: Job[], action: JobsAction): Job[] {
  switch (action.type) {
    case 'add':
      return [{ ...clean(action.input), id: action.id, createdAt: action.now, updatedAt: action.now }, ...state];
    case 'update':
      return state.map((j) => (j.id === action.id ? { ...j, ...clean(action.input), updatedAt: action.now } : j));
    case 'move':
      return state.map((j) => {
        if (j.id !== action.id || j.status === action.status) return j;
        const appliedDate =
          !j.appliedDate && action.status !== 'wishlist' ? action.now.slice(0, 10) : j.appliedDate;
        return { ...j, status: action.status, appliedDate, updatedAt: action.now };
      });
    case 'delete':
      return state.filter((j) => j.id !== action.id);
    case 'replaceAll':
      return action.jobs;
  }
}

/** Trim strings and drop empty optional fields */
function clean(input: JobInput): JobInput {
  const opt = (v?: string) => (v && v.trim() ? v.trim() : undefined);
  return {
    company: input.company.trim(),
    role: input.role.trim(),
    location: input.location.trim(),
    workType: input.workType,
    status: input.status,
    salary: opt(input.salary),
    url: opt(input.url),
    notes: opt(input.notes),
    appliedDate: opt(input.appliedDate),
  };
}

// ---------- Validation ----------

export type FormErrors = Partial<Record<keyof JobInput, string>>;

export function validateJob(input: JobInput): FormErrors {
  const errors: FormErrors = {};
  if (!input.company.trim()) errors.company = 'Company is required';
  if (!input.role.trim()) errors.role = 'Role is required';
  if (input.url?.trim()) {
    try {
      const u = new URL(input.url.trim());
      if (!/^https?:$/.test(u.protocol)) errors.url = 'Use an http(s) link';
    } catch {
      errors.url = 'Enter a valid link, e.g. https://…';
    }
  }
  return errors;
}

// ---------- Filtering & stats ----------

export interface Filters {
  query: string;
  workType: WorkType | 'all';
}

export function filterJobs(jobs: Job[], { query, workType }: Filters): Job[] {
  const q = query.trim().toLowerCase();
  return jobs.filter((j) => {
    if (workType !== 'all' && j.workType !== workType) return false;
    if (!q) return true;
    return [j.company, j.role, j.location, j.notes ?? ''].some((f) => f.toLowerCase().includes(q));
  });
}

export function groupByStatus(jobs: Job[]): Record<Status, Job[]> {
  const groups = Object.fromEntries(STATUSES.map((s) => [s, [] as Job[]])) as Record<Status, Job[]>;
  for (const j of jobs) groups[j.status].push(j);
  return groups;
}

export interface Stats {
  total: number;
  applied: number; // everything that left the wishlist
  active: number; // applied or interviewing
  interviews: number; // reached interview or beyond
  offers: number;
  responseRate: number; // % of applications that reached interview or offer
}

export function computeStats(jobs: Job[]): Stats {
  const applied = jobs.filter((j) => j.status !== 'wishlist').length;
  const interviews = jobs.filter((j) => j.status === 'interview' || j.status === 'offer').length;
  const offers = jobs.filter((j) => j.status === 'offer').length;
  const active = jobs.filter((j) => j.status === 'applied' || j.status === 'interview').length;
  return {
    total: jobs.length,
    applied,
    active,
    interviews,
    offers,
    responseRate: applied ? Math.round((interviews / applied) * 100) : 0,
  };
}

// ---------- Import / export ----------

export function parseImport(text: string): Job[] {
  const data: unknown = JSON.parse(text);
  if (!Array.isArray(data)) throw new Error('File must contain a list of jobs');
  return data.map((raw, i) => {
    const j = raw as Partial<Job>;
    if (!j || typeof j.company !== 'string' || typeof j.role !== 'string') {
      throw new Error(`Job #${i + 1} is missing a company or role`);
    }
    const status = STATUSES.includes(j.status as Status) ? (j.status as Status) : 'wishlist';
    const now = new Date().toISOString();
    return {
      id: typeof j.id === 'string' ? j.id : crypto.randomUUID(),
      company: j.company,
      role: j.role,
      location: typeof j.location === 'string' ? j.location : '',
      workType: j.workType === 'Hybrid' || j.workType === 'On-site' ? j.workType : 'Remote',
      status,
      salary: j.salary,
      url: j.url,
      notes: j.notes,
      appliedDate: j.appliedDate,
      createdAt: j.createdAt ?? now,
      updatedAt: j.updatedAt ?? now,
    };
  });
}

/** "3 days ago"-style relative label for a yyyy-mm-dd date */
export function daysAgo(isoDate: string, today = new Date()): string {
  const d = new Date(isoDate + 'T00:00:00');
  const t = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const days = Math.round((t.getTime() - d.getTime()) / 86_400_000);
  if (days <= 0) return 'today';
  if (days === 1) return 'yesterday';
  if (days < 30) return `${days} days ago`;
  const months = Math.floor(days / 30);
  return months === 1 ? '1 month ago' : `${months} months ago`;
}
