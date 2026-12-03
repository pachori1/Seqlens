import { reverseComplement } from './complement';

const CODON_TABLE: Record<string, string> = {
  'ATA': 'I', 'ATC': 'I', 'ATT': 'I', 'ATG': 'M',
  'ACA': 'T', 'ACC': 'T', 'ACG': 'T', 'ACT': 'T',
  'AAC': 'N', 'AAT': 'N', 'AAA': 'K', 'AAG': 'K',
  'AGC': 'S', 'AGT': 'S', 'AGA': 'R', 'AGG': 'R',
  'CTA': 'L', 'CTC': 'L', 'CTG': 'L', 'CTT': 'L',
  'CCA': 'P', 'CCC': 'P', 'CCG': 'P', 'CCT': 'P',
  'CAC': 'H', 'CAT': 'H', 'CAA': 'Q', 'CAG': 'Q',
  'CGA': 'R', 'CGC': 'R', 'CGG': 'R', 'CGT': 'R',
  'GTA': 'V', 'GTC': 'V', 'GTG': 'V', 'GTT': 'V',
  'GCA': 'A', 'GCC': 'A', 'GCG': 'A', 'GCT': 'A',
  'GAC': 'D', 'GAT': 'D', 'GAA': 'E', 'GAG': 'E',
  'GGA': 'G', 'GGC': 'G', 'GGG': 'G', 'GGT': 'G',
  'TCA': 'S', 'TCC': 'S', 'TCG': 'S', 'TCT': 'S',
  'TTC': 'F', 'TTT': 'F', 'TTA': 'L', 'TTG': 'L',
  'TAC': 'Y', 'TAT': 'Y', 'TAA': '*', 'TAG': '*',
  'TGC': 'C', 'TGT': 'C', 'TGA': '*', 'TGG': 'W',
};

export function translateCodon(codon: string): string {
  if (codon.length !== 3) return '?';
  const c = codon.toUpperCase().replace(/U/g, 'T');
  return CODON_TABLE[c] || '?';
}

export function translateDNA(seq: string, frame: 0 | 1 | 2 = 0): string {
  let protein = '';
  for (let i = frame; i <= seq.length - 3; i += 3) {
    const aa = translateCodon(seq.substring(i, i + 3));
    if (aa === '*') break;
    protein += aa;
  }
  return protein;
}

export function translateDNAFull(seq: string, frame: 0 | 1 | 2 = 0): string {
  let protein = '';
  for (let i = frame; i <= seq.length - 3; i += 3) {
    protein += translateCodon(seq.substring(i, i + 3));
  }
  return protein;
}

export function translateAll3Frames(seq: string): string[] {
  return [
    translateDNAFull(seq, 0),
    translateDNAFull(seq, 1),
    translateDNAFull(seq, 2)
  ];
}

export function translateAll6Frames(seq: string): string[] {
  const rev = reverseComplement(seq);
  return [
    translateDNAFull(seq, 0),
    translateDNAFull(seq, 1),
    translateDNAFull(seq, 2),
    translateDNAFull(rev, 0),
    translateDNAFull(rev, 1),
    translateDNAFull(rev, 2)
  ];
}

export function getStartCodons(): string[] {
  return ['ATG', 'GTG', 'TTG'];
}

export function isStopCodon(codon: string): boolean {
  return translateCodon(codon) === '*';
}

export function isStartCodon(codon: string): boolean {
  const c = codon.toUpperCase().replace(/U/g, 'T');
  return c === 'ATG' || c === 'GTG' || c === 'TTG';
}
