import type { RestrictionEnzyme } from '@/types/enzyme';
import type { DigestFragment } from '@/types/sequence';
import { findAllCutSites } from './cutSiteFinder';

export function simulateDigest(
  sequence: string,
  enzymes: RestrictionEnzyme[],
  topology: 'circular' | 'linear'
): DigestFragment[] {
  const cutSitesMap = findAllCutSites(sequence, enzymes, topology);
  
  interface CutEvent {
    position: number;
    enzymes: string[];
  }
  
  const cutsByPos = new Map<number, Set<string>>();
  
  for (const [enzName, sites] of cutSitesMap.entries()) {
    for (const site of sites) {
      // Typically fragments are defined by the top cut position
      const pos = site.topCut;
      if (!cutsByPos.has(pos)) cutsByPos.set(pos, new Set());
      cutsByPos.get(pos)!.add(enzName);
    }
  }
  
  if (cutsByPos.size === 0) {
    return [{
      size: sequence.length,
      start: 0,
      end: sequence.length - 1,
      sequence: sequence,
      enzymesUsed: []
    }];
  }

  const cuts: CutEvent[] = Array.from(cutsByPos.entries())
    .map(([pos, enzSet]) => ({ position: pos, enzymes: Array.from(enzSet) }))
    .sort((a, b) => a.position - b.position);
    
  const fragments: DigestFragment[] = [];
  
  for (let i = 0; i < cuts.length - 1; i++) {
    const startCut = cuts[i];
    const endCut = cuts[i + 1];
    
    const fragSeq = sequence.substring(startCut.position, endCut.position);
    fragments.push({
      size: fragSeq.length,
      start: startCut.position,
      end: endCut.position - 1,
      sequence: fragSeq,
      enzymesUsed: [...startCut.enzymes, ...endCut.enzymes]
    });
  }
  
  // Handle ends
  const firstCut = cuts[0];
  const lastCut = cuts[cuts.length - 1];
  
  if (topology === 'circular') {
    const wrapSeq = sequence.substring(lastCut.position) + sequence.substring(0, firstCut.position);
    fragments.push({
      size: wrapSeq.length,
      start: lastCut.position,
      end: firstCut.position === 0 ? sequence.length - 1 : firstCut.position - 1, // End is technically before first cut
      sequence: wrapSeq,
      enzymesUsed: [...lastCut.enzymes, ...firstCut.enzymes]
    });
  } else {
    // Linear
    if (firstCut.position > 0) {
      fragments.push({
        size: firstCut.position,
        start: 0,
        end: firstCut.position - 1,
        sequence: sequence.substring(0, firstCut.position),
        enzymesUsed: [...firstCut.enzymes]
      });
    }
    if (lastCut.position < sequence.length) {
      fragments.push({
        size: sequence.length - lastCut.position,
        start: lastCut.position,
        end: sequence.length - 1,
        sequence: sequence.substring(lastCut.position),
        enzymesUsed: [...lastCut.enzymes]
      });
    }
  }

  return fragments.sort((a, b) => b.size - a.size);
}
