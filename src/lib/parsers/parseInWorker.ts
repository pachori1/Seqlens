import type { DNASequence } from '@/types/sequence';
import { isFasta, parseAny, parseMultiFasta } from './index';
import { importProjectFile } from '@/lib/storage/projectFile';

/** Parse large files without blocking sequence navigation and controls. */
export function parseInWorker(text: string, project = false): Promise<DNASequence[]> {
  if (typeof Worker === 'undefined') return Promise.resolve().then(() => project ? [importProjectFile(text)] : isFasta(text) ? parseMultiFasta(text) : [parseAny(text)]);
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('../../workers/parse.worker.ts', import.meta.url), { type: 'module' });
    worker.onmessage = (event: MessageEvent<{ documents?: DNASequence[]; error?: string }>) => {
      worker.terminate();
      if (event.data.documents) resolve(event.data.documents);
      else reject(new Error(event.data.error || 'Could not parse this file.'));
    };
    worker.onerror = () => { worker.terminate(); reject(new Error('The file parser stopped unexpectedly.')); };
    worker.postMessage({ text, project });
  });
}
