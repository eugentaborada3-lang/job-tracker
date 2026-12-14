import type { Job } from '../types';
import { toLocalISODate } from './jobs';

/** Demo data shown on first visit so the board isn't empty. Companies are fictional. */
export function sampleJobs(today = new Date()): Job[] {
  // positive offset = days in the past, negative = days in the future
  const day = (offset: number) => {
    const d = new Date(today);
    d.setDate(d.getDate() - offset);
    return toLocalISODate(d);
  };
  const now = today.toISOString();
  const base = { createdAt: now, updatedAt: now };
  return [
    { id: 's1', company: 'Northwind Labs', role: 'Junior Frontend Developer', location: 'Cebu City', workType: 'Hybrid', status: 'interview', salary: '₱35k–45k / mo', appliedDate: day(9), followUpDate: day(-2), notes: 'Technical interview Friday. Review React hooks.', ...base },
    { id: 's2', company: 'Bluepeak Software', role: 'Junior Full-Stack Developer', location: 'Remote (PH)', workType: 'Remote', status: 'applied', appliedDate: day(4), followUpDate: day(1), url: 'https://example.com/jobs/bluepeak', ...base },
    { id: 's3', company: 'Coral Systems', role: 'Software Engineer I', location: 'Mandaue City', workType: 'On-site', status: 'applied', appliedDate: day(2), followUpDate: day(-5), ...base },
    { id: 's4', company: 'Lumen Digital', role: 'React Developer', location: 'Remote', workType: 'Remote', status: 'wishlist', notes: 'Wants a Next.js portfolio project. Build one first.', ...base },
    { id: 's5', company: 'Harbor Tech', role: 'Associate Developer', location: 'Cebu IT Park', workType: 'Hybrid', status: 'offer', salary: '₱40k / mo', appliedDate: day(21), notes: 'Offer received. Reply by next week.', ...base },
    { id: 's6', company: 'Atlas Cloud', role: 'Junior Go Developer', location: 'Remote', workType: 'Remote', status: 'rejected', appliedDate: day(30), ...base },
  ];
}
