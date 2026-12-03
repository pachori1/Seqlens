import { parseAny, parseMultiFasta, isFasta } from '@/lib/parsers';
import { importProjectFile } from '@/lib/storage/projectFile';

self.onmessage = (event: MessageEvent<{ text: string; project: boolean }>) => {
  try {
    const documents = event.data.project ? [importProjectFile(event.data.text)] : isFasta(event.data.text) ? parseMultiFasta(event.data.text) : [parseAny(event.data.text)];
    self.postMessage({ documents });
  } catch (error) {
    self.postMessage({ error: error instanceof Error ? error.message : 'Could not parse this file.' });
  }
};
