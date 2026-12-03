import type { RestrictionEnzyme, EnzymeFilterPreset } from '@/types/enzyme';

let enzymeCache: RestrictionEnzyme[] | null = null;

export async function loadEnzymeDatabase(): Promise<RestrictionEnzyme[]> {
  if (enzymeCache) return enzymeCache;
  const response = await fetch('/data/rebase-enzymes.json');
  enzymeCache = await response.json() as RestrictionEnzyme[];
  return enzymeCache;
}

export function filterEnzymes(
  enzymes: RestrictionEnzyme[],
  preset: EnzymeFilterPreset,
  cutSitesByName?: Map<string, number>
): RestrictionEnzyme[] {
  switch (preset) {
    case 'all': return enzymes;
    case 'common': return enzymes.filter(e => e.isCommon);
    case 'six-cutters': return enzymes.filter(e => e.recognitionLength === 6);
    case 'four-cutters': return enzymes.filter(e => e.recognitionLength === 4);
    case 'blunt': return enzymes.filter(e => e.overhangType === 'blunt');
    case 'commercial': return enzymes.filter(e => e.isCommerciallyAvailable);
    case 'single-cutters':
      if (!cutSitesByName) return enzymes;
      return enzymes.filter(e => cutSitesByName.get(e.name) === 1);
    default: return enzymes;
  }
}

export function searchEnzymes(enzymes: RestrictionEnzyme[], query: string): RestrictionEnzyme[] {
  const q = query.toLowerCase();
  return enzymes.filter(e =>
    e.name.toLowerCase().includes(q) ||
    e.recognitionSeq.toLowerCase().includes(q)
  );
}

export const COMMON_ENZYMES = [
  'EcoRI', 'HindIII', 'BamHI', 'NcoI', 'NdeI', 'XhoI', 'XbaI', 'SalI',
  'KpnI', 'SacI', 'PstI', 'BglII', 'ClaI', 'EcoRV', 'NheI', 'SpeI',
  'NotI', 'AgeI', 'MluI', 'AscI', 'PacI',
];
