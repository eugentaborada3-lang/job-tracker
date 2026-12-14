import { describe, expect, it } from 'vitest';
import {
  computeStats,
  countFollowUpsDue,
  daysAgo,
  filterJobs,
  followUpInfo,
  jobsReducer,
  parseImport,
  toLocalISODate,
  validateJob,
} from './jobs';
import type { Job, JobInput } from '../types';

const NOW = '2026-12-14T10:00:00.000Z';

const input = (over: Partial<JobInput> = {}): JobInput => ({
  company: 'Acme',
  role: 'Junior Developer',
  location: 'Cebu City',
  workType: 'Remote',
  status: 'applied',
  ...over,
});

const job = (over: Partial<Job> = {}): Job => ({
  id: crypto.randomUUID(),
  ...input(),
  createdAt: NOW,
  updatedAt: NOW,
  ...over,
});

describe('jobsReducer', () => {
  it('adds a job to the top with trimmed fields and no empty optionals', () => {
    const state = jobsReducer([job({ id: 'old' })], {
      type: 'add',
      id: 'new',
      now: NOW,
      input: input({ company: '  Globex  ', notes: '   ', url: '' }),
    });
    expect(state[0]).toMatchObject({ id: 'new', company: 'Globex', createdAt: NOW });
    expect(state[0].notes).toBeUndefined();
    expect(state[0].url).toBeUndefined();
    expect(state).toHaveLength(2);
  });

  it('moves a job and sets the applied date when it leaves the wishlist', () => {
    const state = jobsReducer([job({ id: 'a', status: 'wishlist', appliedDate: undefined })], {
      type: 'move',
      id: 'a',
      status: 'applied',
      now: NOW,
    });
    expect(state[0].status).toBe('applied');
    expect(state[0].appliedDate).toBe('2026-12-14');
  });

  it('keeps an existing applied date when moving', () => {
    const state = jobsReducer([job({ id: 'a', status: 'applied', appliedDate: '2026-12-01' })], {
      type: 'move',
      id: 'a',
      status: 'interview',
      now: NOW,
    });
    expect(state[0].appliedDate).toBe('2026-12-01');
  });

  it('returns the same object when moving to the same column', () => {
    const original = job({ id: 'a', status: 'offer' });
    const state = jobsReducer([original], { type: 'move', id: 'a', status: 'offer', now: NOW });
    expect(state[0]).toBe(original);
  });

  it('updates and deletes jobs', () => {
    let state = [job({ id: 'a' }), job({ id: 'b' })];
    state = jobsReducer(state, { type: 'update', id: 'a', input: input({ role: 'SWE I' }), now: NOW });
    expect(state.find((j) => j.id === 'a')?.role).toBe('SWE I');
    state = jobsReducer(state, { type: 'delete', id: 'b' });
    expect(state.map((j) => j.id)).toEqual(['a']);
  });
});

describe('validateJob', () => {
  it('requires company and role', () => {
    expect(validateJob(input({ company: ' ', role: '' }))).toEqual({
      company: 'Company is required',
      role: 'Role is required',
    });
  });

  it('accepts http(s) links and rejects others', () => {
    expect(validateJob(input({ url: 'https://example.com/job' }))).toEqual({});
    expect(validateJob(input({ url: 'not a url' })).url).toBeDefined();
    expect(validateJob(input({ url: 'javascript:alert(1)' })).url).toBeDefined();
  });
});

describe('filterJobs', () => {
  const jobs = [
    job({ company: 'Acme', workType: 'Remote' }),
    job({ company: 'Globex', workType: 'On-site', notes: 'React interview' }),
  ];

  it('searches company, role and notes, case-insensitively', () => {
    expect(filterJobs(jobs, { query: 'acme', workType: 'all' })).toHaveLength(1);
    expect(filterJobs(jobs, { query: 'REACT', workType: 'all' })[0].company).toBe('Globex');
  });

  it('filters by work type', () => {
    expect(filterJobs(jobs, { query: '', workType: 'On-site' }).map((j) => j.company)).toEqual(['Globex']);
  });
});

describe('computeStats', () => {
  it('computes counts and response rate', () => {
    const stats = computeStats([
      job({ status: 'wishlist' }),
      job({ status: 'applied' }),
      job({ status: 'applied' }),
      job({ status: 'interview' }),
      job({ status: 'offer' }),
      job({ status: 'rejected' }),
    ]);
    expect(stats).toEqual({ total: 6, applied: 5, active: 3, interviews: 2, offers: 1, responseRate: 40 });
  });

  it('has a 0% response rate with no applications', () => {
    expect(computeStats([]).responseRate).toBe(0);
  });
});

describe('parseImport', () => {
  it('fills in defaults for missing fields', () => {
    const [j] = parseImport(JSON.stringify([{ company: 'Acme', role: 'Dev', status: 'bogus' }]));
    expect(j).toMatchObject({ company: 'Acme', status: 'wishlist', workType: 'Remote', location: '' });
    expect(j.id).toBeTruthy();
  });

  it('rejects files that are not a list of jobs', () => {
    expect(() => parseImport('{}')).toThrow('list of jobs');
    expect(() => parseImport('[{"company":"Acme"}]')).toThrow('Job #1');
  });
});

describe('follow-ups', () => {
  const today = new Date(2026, 11, 14);

  it('labels follow-up dates relative to today', () => {
    expect(followUpInfo('2026-12-11', today)).toEqual({ label: 'Follow-up overdue by 3 days', tone: 'overdue' });
    expect(followUpInfo('2026-12-13', today)).toEqual({ label: 'Follow-up overdue by 1 day', tone: 'overdue' });
    expect(followUpInfo('2026-12-14', today)).toEqual({ label: 'Follow up today', tone: 'today' });
    expect(followUpInfo('2026-12-15', today)).toEqual({ label: 'Follow up tomorrow', tone: 'soon' });
    expect(followUpInfo('2026-12-17', today)).toEqual({ label: 'Follow up in 3 days', tone: 'soon' });
    expect(followUpInfo('2026-12-24', today)).toEqual({ label: 'Follow up in 10 days', tone: 'later' });
  });

  it('counts follow-ups due for active jobs only', () => {
    const jobs = [
      job({ status: 'applied', followUpDate: '2026-12-10' }), // overdue
      job({ status: 'interview', followUpDate: '2026-12-14' }), // today
      job({ status: 'applied', followUpDate: '2026-12-20' }), // future
      job({ status: 'rejected', followUpDate: '2026-12-01' }), // closed, ignored
      job({ status: 'offer', followUpDate: '2026-12-01' }), // closed, ignored
      job({ status: 'applied' }), // no date
    ];
    expect(countFollowUpsDue(jobs, today)).toBe(2);
  });

  it('rejects a follow-up before the applied date', () => {
    expect(validateJob(input({ appliedDate: '2026-12-10', followUpDate: '2026-12-09' })).followUpDate).toBeDefined();
    expect(validateJob(input({ appliedDate: '2026-12-10', followUpDate: '2026-12-10' }))).toEqual({});
  });

  it('keeps the follow-up date through add and import', () => {
    const [added] = jobsReducer([], { type: 'add', id: 'x', now: NOW, input: input({ followUpDate: '2026-12-20' }) });
    expect(added.followUpDate).toBe('2026-12-20');
    const [imported] = parseImport(JSON.stringify([{ company: 'A', role: 'B', followUpDate: '2026-12-20' }]));
    expect(imported.followUpDate).toBe('2026-12-20');
  });

  it('formats local dates without UTC shift', () => {
    expect(toLocalISODate(new Date(2026, 0, 5, 1, 30))).toBe('2026-01-05');
  });
});

describe('daysAgo', () => {
  const today = new Date(2026, 11, 14);
  it('formats relative dates', () => {
    expect(daysAgo('2026-12-14', today)).toBe('today');
    expect(daysAgo('2026-12-13', today)).toBe('yesterday');
    expect(daysAgo('2026-12-04', today)).toBe('10 days ago');
    expect(daysAgo('2026-10-01', today)).toBe('2 months ago');
  });
});
