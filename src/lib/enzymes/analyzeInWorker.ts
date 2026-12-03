import type { CutSite, RestrictionEnzyme } from '@/types/enzyme';
import { findAllCutSites } from './cutSiteFinder';

let running: { key: string; worker: Worker; promise: Promise<Map<string, CutSite[]>>; reject: (error: Error) => void } | null = null;
let requestId = 0;

export function analyzeInWorker(sequence: string, enzymes: RestrictionEnzyme[], topology: 'linear' | 'circular', key: string): Promise<Map<string, CutSite[]>> {
  if (running?.key === key) return running.promise;
  if (running) { running.worker.terminate(); running.reject(new Error('Restriction analysis superseded by a newer request')); running = null; }
  if (typeof Worker === 'undefined') return Promise.resolve(findAllCutSites(sequence, enzymes, topology));
  const worker = new Worker(new URL('../../workers/restriction.worker.ts', import.meta.url), { type: 'module' });
  const id = ++requestId;
  let rejectRunning!: (error: Error) => void;
  const promise = new Promise<Map<string, CutSite[]>>((resolve, reject) => {
    rejectRunning = reject;
    worker.onmessage = (event: MessageEvent<{ id: number; sites?: Array<[string, CutSite[]]>; error?: string }>) => {
      if (event.data.id !== id) return;
      worker.terminate();
      if (running?.worker === worker) running = null;
      if (event.data.error) reject(new Error(event.data.error));
      else resolve(new Map(event.data.sites ?? []));
    };
    worker.onerror = (event) => {
      worker.terminate();
      if (running?.worker === worker) running = null;
      reject(new Error(event.message || 'Restriction analysis failed'));
    };
    worker.postMessage({ id, sequence, enzymes, topology });
  });
  running = { key, worker, promise, reject: rejectRunning };
  return promise;
}
