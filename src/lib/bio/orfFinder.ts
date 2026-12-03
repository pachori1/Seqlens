import { ORF } from '@/types/sequence';
import { translateDNA, isStopCodon, isStartCodon, translateDNAFull } from './translation';
import { reverseComplement } from './complement';

export function findORFsInFrame(seq: string, frame: 0 | 1 | 2, strand: '+' | '-', minLength: number): ORF[] {
  const orfs: ORF[] = [];
  let currentStart = -1;
  const seqLength = seq.length;

  for (let i = frame; i <= seqLength - 3; i += 3) {
    const codon = seq.substring(i, i + 3);
    
    if (currentStart === -1 && isStartCodon(codon)) {
      currentStart = i;
    }
    
    if (currentStart !== -1 && isStopCodon(codon)) {
      const length = i + 3 - currentStart;
      if (length >= minLength) {
        const dnaSeq = seq.substring(currentStart, i + 3);
        const actualStart = strand === '+' ? currentStart : seqLength - (i + 3);
        const actualEnd = strand === '+' ? i + 2 : seqLength - currentStart - 1;
        
        orfs.push({
          id: `orf-${strand}${frame}-${actualStart}`,
          start: actualStart,
          end: actualEnd,
          strand,
          frame,
          length,
          proteinLength: Math.floor(length / 3) - 1, // exclude stop
          proteinSequence: translateDNA(dnaSeq),
          startCodon: seq.substring(currentStart, currentStart + 3),
          stopCodon: codon
        });
      }
      currentStart = -1;
    }
  }
  
  // Handle ORF without stop codon at the end
  if (currentStart !== -1) {
    const endPos = seqLength - (seqLength - currentStart) % 3;
    const length = endPos - currentStart;
    if (length >= minLength) {
      const dnaSeq = seq.substring(currentStart, endPos);
      const actualStart = strand === '+' ? currentStart : seqLength - endPos;
      const actualEnd = strand === '+' ? endPos - 1 : seqLength - currentStart - 1;
      
      orfs.push({
        id: `orf-${strand}${frame}-${actualStart}`,
        start: actualStart,
        end: actualEnd,
        strand,
        frame,
        length,
        proteinLength: Math.floor(length / 3),
        proteinSequence: translateDNAFull(dnaSeq),
        startCodon: seq.substring(currentStart, currentStart + 3),
        stopCodon: null
      });
    }
  }

  return orfs;
}

export function findORFs(
  seq: string,
  options?: { minLength?: number; topology?: 'circular' | 'linear'; includeAlternativeStarts?: boolean }
): ORF[] {
  const minLength = options?.minLength ?? 300;
  const isCircular = options?.topology === 'circular';
  
  let searchSeq = seq;
  if (isCircular) {
    searchSeq += seq;
  }
  
  const revSeq = reverseComplement(searchSeq);
  const orfs: ORF[] = [];
  
  for (let frame = 0; frame < 3; frame++) {
    orfs.push(...findORFsInFrame(searchSeq, frame as 0 | 1 | 2, '+', minLength));
    orfs.push(...findORFsInFrame(revSeq, frame as 0 | 1 | 2, '-', minLength));
  }
  
  // For circular, filter out ORFs that start beyond the original sequence length
  // and fix up the ends that wrap around
  const filteredOrfs = orfs.filter(orf => {
    if (!isCircular) return true;
    if (orf.start >= seq.length) return false;
    // Cap length to full sequence length for circular
    if (orf.length > seq.length) return false;
    
    // adjust end if it wraps
    if (orf.end >= seq.length) {
      orf.end = orf.end % seq.length;
    }
    return true;
  });
  
  // Deduplicate ORFs (might happen with circular sequence logic)
  const uniqueOrfsMap = new Map<string, ORF>();
  for (const orf of filteredOrfs) {
    const key = `${orf.strand}-${orf.start}-${orf.end}`;
    if (!uniqueOrfsMap.has(key) || uniqueOrfsMap.get(key)!.length < orf.length) {
      uniqueOrfsMap.set(key, orf);
    }
  }
  
  const uniqueOrfs = Array.from(uniqueOrfsMap.values());
  uniqueOrfs.sort((a, b) => b.length - a.length);
  
  return uniqueOrfs;
}
