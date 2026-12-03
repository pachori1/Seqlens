import { findAllCutSites } from '@/lib/enzymes/cutSiteFinder';
import type { RestrictionEnzyme, CutSite } from '@/types/enzyme';

self.onmessage = (event: MessageEvent<{ id: number; sequence: string; enzymes: RestrictionEnzyme[]; topology: 'linear' | 'circular' }>) => {
  const { id, sequence, enzymes, topology } = event.data;
  try {
    const sites = findAllCutSites(sequence, enzymes, topology);
    self.postMessage({ id, sites: Array.from(sites.entries()) } satisfies { id: number; sites: Array<[string, CutSite[]]> });
  } catch (error) {
    self.postMessage({ id, error: error instanceof Error ? error.message : String(error) });
  }
};
