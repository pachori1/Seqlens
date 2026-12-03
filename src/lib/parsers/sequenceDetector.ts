import type { DNASequence } from '@/types/sequence';
import { parseGenBank } from './genbank';
import { parseFasta, isFasta } from './fasta';
import { validateAndCleanSequence, isStrictDNABase, isAmbiguousBase } from '@/lib/bio/validation';
import { generateId } from '@/lib/utils/formatters';

export function detectFormat(text: string): 'genbank' | 'fasta' | 'raw' | 'unknown' {
  const trimmed = text.trim();
  
  if (trimmed.startsWith('LOCUS')) {
    return 'genbank';
  }
  
  if (isFasta(trimmed)) {
    return 'fasta';
  }
  
  const cleaned = trimmed.replace(/[\s0-9]/g, '').toUpperCase();
  if (cleaned.length > 0) {
    let isValidRaw = true;
    for (let i = 0; i < cleaned.length; i++) {
      const char = cleaned[i];
      if (!isStrictDNABase(char) && !isAmbiguousBase(char) && char !== 'U') {
        isValidRaw = false;
        break;
      }
    }
    if (isValidRaw) {
      return 'raw';
    }
  }
  
  return 'unknown';
}

export function rawToSequence(seq: string, name: string = 'Untitled Sequence'): DNASequence {
  const validation = validateAndCleanSequence(seq);
  return {
    id: generateId(),
    name,
    sequence: validation.cleanedSequence.replace(/U/g, 'T'),
    topology: 'linear',
    features: [],
    description: '',
    accession: '',
    organism: '',
    source: 'paste',
    createdAt: new Date(),
    updatedAt: new Date(),
    importWarnings: validation.cleanedSequence.includes('U') ? ['RNA U bases were converted to DNA T bases.'] : []
  };
}

export function parseAny(text: string): DNASequence {
  const format = detectFormat(text);
  
  if (format === 'genbank') {
    return parseGenBank(text);
  } else if (format === 'fasta') {
    return parseFasta(text);
  } else if (format === 'raw') {
    return rawToSequence(text);
  }
  
  throw new Error('Unknown sequence format');
}
