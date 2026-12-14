import { useCallback, useEffect, useReducer } from 'react';
import { jobsReducer, parseImport } from '../lib/jobs';
import { sampleJobs } from '../lib/sampleData';
import type { Job, JobInput, Status } from '../types';

const STORAGE_KEY = 'job-tracker:v1';

function loadInitial(): Job[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) return sampleJobs(); // first visit: show demo data
    return parseImport(raw);
  } catch {
    return [];
  }
}

/** All job state lives here and is saved to localStorage on every change. */
export function useJobs() {
  const [jobs, dispatch] = useReducer(jobsReducer, undefined, loadInitial);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(jobs));
  }, [jobs]);

  const now = () => new Date().toISOString();

  return {
    jobs,
    addJob: useCallback((input: JobInput) => dispatch({ type: 'add', input, id: crypto.randomUUID(), now: now() }), []),
    updateJob: useCallback((id: string, input: JobInput) => dispatch({ type: 'update', id, input, now: now() }), []),
    moveJob: useCallback((id: string, status: Status) => dispatch({ type: 'move', id, status, now: now() }), []),
    deleteJob: useCallback((id: string) => dispatch({ type: 'delete', id }), []),
    replaceAll: useCallback((jobs: Job[]) => dispatch({ type: 'replaceAll', jobs }), []),
  };
}
