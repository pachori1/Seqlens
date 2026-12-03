import type { DNASequence } from '@/types/sequence';
import { validateAndCleanSequence } from '@/lib/bio/validation';
import { generateId } from '@/lib/utils/formatters';

export function isFasta(text: string): boolean {
  return text.trim().startsWith('>');
}

export function parseFasta(text: string): DNASequence {
  const lines = text.trim().split(/\r?\n/);
  let name = 'Untitled Sequence';
  let description = '';
  
  if (lines.length > 0 && lines[0].startsWith('>')) {
    const header = lines[0].substring(1).trim();
    const spaceIdx = header.indexOf(' ');
    if (spaceIdx !== -1) {
      name = header.substring(0, spaceIdx);
      description = header.substring(spaceIdx + 1).trim();
    } else {
      name = header;
    }
    lines.shift();
  }
  
  if (lines.some((line) => line.trim().startsWith('>'))) throw new Error('This FASTA contains multiple records. Select one record from the import preview.');
  const rawSeq = lines.join('').replace(/[\s0-9]/g, '').toUpperCase();
  if (!rawSeq || !/^[ACGTRYKMSWBDHVNU]+$/.test(rawSeq)) throw new Error('FASTA must contain DNA bases (IUPAC letters); protein and invalid characters are not supported.');
  const validation = validateAndCleanSequence(rawSeq);
  const hasRNA = rawSeq.includes('U');
  
  return {
    id: generateId(),
    name,
    sequence: validation.cleanedSequence.replace(/U/g, 'T'),
    topology: 'linear',
    features: [],
    description,
    accession: '',
    organism: '',
    source: 'file',
    createdAt: new Date(),
    updatedAt: new Date(),
    importWarnings: hasRNA ? ['RNA U bases were converted to DNA T bases.'] : []
  };
}

export function parseMultiFasta(text: string): DNASequence[] {
  if (!isFasta(text)) return [];
  const entries = text.trim().split(/(?=^>)/m).filter((entry) => entry.trim().length > 0);
  return entries.map(entry => parseFasta(entry));
}
