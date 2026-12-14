import { Briefcase, MessagesSquare, PartyPopper, TrendingUp } from 'lucide-react';
import type { ReactNode } from 'react';
import type { Stats } from '../lib/jobs';

export function StatsBar({ stats, followUpsDue }: { stats: Stats; followUpsDue: number }) {
  return (
    <section aria-label="Job search summary" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <Stat icon={<Briefcase size={18} />} tone="text-sky-600 bg-sky-50 dark:text-sky-300 dark:bg-sky-500/10" label="Applications sent" value={stats.applied} hint={`${stats.total} tracked in total`} />
      <Stat icon={<TrendingUp size={18} />} tone="text-amber-600 bg-amber-50 dark:text-amber-300 dark:bg-amber-500/10" label="In progress" value={stats.active} hint={followUpsDue ? `${followUpsDue} follow-up${followUpsDue === 1 ? '' : 's'} due` : 'No follow-ups due'} />
      <Stat icon={<MessagesSquare size={18} />} tone="text-violet-600 bg-violet-50 dark:text-violet-300 dark:bg-violet-500/10" label="Response rate" value={`${stats.responseRate}%`} hint={`${stats.interviews} reached interview`} />
      <Stat icon={<PartyPopper size={18} />} tone="text-emerald-600 bg-emerald-50 dark:text-emerald-300 dark:bg-emerald-500/10" label="Offers" value={stats.offers} hint={stats.offers ? 'Congratulations!' : 'Keep going'} />
    </section>
  );
}

function Stat({ icon, tone, label, value, hint }: { icon: ReactNode; tone: string; label: string; value: ReactNode; hint: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center gap-3">
        <span className={`grid h-9 w-9 place-items-center rounded-xl ${tone}`} aria-hidden>
          {icon}
        </span>
        <span className="text-sm text-slate-500 dark:text-slate-400">{label}</span>
      </div>
      <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">{value}</p>
      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{hint}</p>
    </div>
  );
}
