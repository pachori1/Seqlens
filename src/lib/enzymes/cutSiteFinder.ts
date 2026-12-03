import type { RestrictionEnzyme, CutSite } from '@/types/enzyme';
import { reverseComplement } from '@/lib/bio/complement';

const IUPAC_BASES: Record<string, string[]> = {
  A: ['A'], T: ['T'], G: ['G'], C: ['C'],
  R: ['A', 'G'], Y: ['C', 'T'], S: ['G', 'C'], W: ['A', 'T'],
  K: ['G', 'T'], M: ['A', 'C'], B: ['C', 'G', 'T'], D: ['A', 'G', 'T'],
  H: ['A', 'C', 'T'], V: ['A', 'C', 'G'], N: ['A', 'T', 'G', 'C'],
};

export function recognitionToRegex(recognitionSeq: string): RegExp {
  let pattern = '';
  for (const char of recognitionSeq.toUpperCase()) {
    const bases = IUPAC_BASES[char] || [char];
    pattern += `[${bases.join('')}]`;
  }
  return new RegExp(pattern, 'gi');
}

export function findCutSites(
  sequence: string,
  enzyme: RestrictionEnzyme,
  topology: 'circular' | 'linear'
): CutSite[] {
  const length = sequence.length;
  const motifLength = enzyme.recognitionSeq.length;
  if (!length || motifLength > length) return [];
  const seqToSearch = topology === 'circular' ? sequence + sequence.slice(0, motifLength - 1) : sequence;
  const cutSites: CutSite[] = [];
  const normalize = (position: number) => ((position % length) + length) % length;
  const overhang = (a: number, b: number) => {
    const from = Math.min(a, b);
    const size = Math.abs(a - b);
    if (topology === 'linear') return sequence.slice(from, from + size).toUpperCase();
    let result = '';
    for (let i = 0; i < size; i++) result += sequence[normalize(from + i)];
    return result.toUpperCase();
  };
  const motifs: Array<{ motif: string; strand: '+' | '-' }> = [{ motif: enzyme.recognitionSeq, strand: '+' }];
  const reverseMotif = reverseComplement(enzyme.recognitionSeq);
  if (reverseMotif.toUpperCase() !== enzyme.recognitionSeq.toUpperCase()) motifs.push({ motif: reverseMotif, strand: '-' });
  for (const { motif, strand } of motifs) {
    const regex = recognitionToRegex(motif);
    let match: RegExpExecArray | null;
    while ((match = regex.exec(seqToSearch)) !== null) {
      regex.lastIndex = match.index + 1;
      const position = match.index;
      if (position >= length) break;
      const topAbsolute = position + (strand === '+' ? enzyme.cutTop : motifLength - enzyme.cutBottom);
      const bottomAbsolute = position + (strand === '+' ? enzyme.cutBottom : motifLength - enzyme.cutTop);
      if (topology === 'linear' && (topAbsolute < 0 || bottomAbsolute < 0 || topAbsolute > length || bottomAbsolute > length)) continue;
      const topCut = topology === 'circular' ? normalize(topAbsolute) : topAbsolute;
      const bottomCut = topology === 'circular' ? normalize(bottomAbsolute) : bottomAbsolute;
      const sticky = overhang(topAbsolute, bottomAbsolute);
      cutSites.push({ enzyme, position, topCut, bottomCut, overhang5: enzyme.overhangType === '5prime' ? sticky : '', overhang3: enzyme.overhangType === '3prime' ? sticky : '', strand });
    }
  }
  return cutSites.sort((a, b) => a.position - b.position || a.strand!.localeCompare(b.strand!));
}

export function findAllCutSites(
  sequence: string,
  enzymes: RestrictionEnzyme[],
  topology: 'circular' | 'linear'
): Map<string, CutSite[]> {
  const result = new Map<string, CutSite[]>();
  for (const enzyme of enzymes) {
    const sites = findCutSites(sequence, enzyme, topology);
    if (sites.length > 0) {
      result.set(enzyme.name, sites);
    }
  }
  return result;
}
