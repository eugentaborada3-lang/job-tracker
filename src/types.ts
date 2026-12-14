export const STATUSES = ['wishlist', 'applied', 'interview', 'offer', 'rejected'] as const;
export type Status = (typeof STATUSES)[number];

export const WORK_TYPES = ['Remote', 'Hybrid', 'On-site'] as const;
export type WorkType = (typeof WORK_TYPES)[number];

export interface Job {
  id: string;
  company: string;
  role: string;
  location: string;
  workType: WorkType;
  status: Status;
  salary?: string;
  url?: string;
  notes?: string;
  /** ISO date (yyyy-mm-dd) the application was sent */
  appliedDate?: string;
  /** ISO date (yyyy-mm-dd) to follow up with the company */
  followUpDate?: string;
  createdAt: string;
  updatedAt: string;
}

/** Fields the user fills in the form */
export type JobInput = Omit<Job, 'id' | 'createdAt' | 'updatedAt'>;

export const STATUS_META: Record<Status, { label: string; dot: string; ring: string }> = {
  wishlist: { label: 'Wishlist', dot: 'bg-slate-400', ring: 'ring-slate-400/30' },
  applied: { label: 'Applied', dot: 'bg-sky-500', ring: 'ring-sky-500/30' },
  interview: { label: 'Interview', dot: 'bg-violet-500', ring: 'ring-violet-500/30' },
  offer: { label: 'Offer', dot: 'bg-emerald-500', ring: 'ring-emerald-500/30' },
  rejected: { label: 'Rejected', dot: 'bg-rose-500', ring: 'ring-rose-500/30' },
};
