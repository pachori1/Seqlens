import { ValidationResult, Topology } from '@/types/sequence';

export function isStrictDNABase(char: string): boolean {
  const c = char.toUpperCase();
  return c === 'A' || c === 'T' || c === 'G' || c === 'C';
}

export function isAmbiguousBase(char: string): boolean {
  const c = char.toUpperCase();
  return 'NRY SWKMBDHV'.includes(c) && c !== ' ';
}

export function isValidIUPACBase(char: string): boolean {
  return isStrictDNABase(char) || isAmbiguousBase(char) || char.toUpperCase() === 'U';
}

export function detectTopologyFromInput(input: string): Topology {
  if (input.includes('circular') || input.includes('CIRCULAR')) {
    return 'circular';
  }
  return 'linear';
}

export function validateAndCleanSequence(input: string): ValidationResult {
  const lines = input.split('\n');
  let cleanedSequence = '';
  const invalidChars = new Set<string>();
  const ambiguousBases = new Set<string>();
  const warnings: string[] = [];
  const errors: string[] = [];

  let isGenBank = false;
  
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith('>')) {
      // FASTA header line — skip it, sequence follows on next lines
      continue;
    }
    if (trimmed.startsWith('LOCUS')) {
      isGenBank = true;
    }
    if (isGenBank && (trimmed.startsWith('ORIGIN') || trimmed.startsWith('//'))) {
      continue;
    }
    
    // Remove numbers, whitespace, and common GenBank artifacts
    const cleanedLine = trimmed.replace(/[\s0-9]/g, '').toUpperCase();
    
    for (const char of cleanedLine) {
      if (isStrictDNABase(char) || char === 'U') {
        cleanedSequence += char;
      } else if (isAmbiguousBase(char)) {
        cleanedSequence += char;
        ambiguousBases.add(char);
      } else {
        invalidChars.add(char);
      }
    }
  }

  const result: ValidationResult = {
    isValid: invalidChars.size === 0 && cleanedSequence.length > 0,
    cleanedSequence,
    originalLength: input.length,
    cleanedLength: cleanedSequence.length,
    invalidChars: Array.from(invalidChars),
    ambiguousBases: Array.from(ambiguousBases),
    detectedTopology: detectTopologyFromInput(input),
    warnings,
    errors
  };

  if (result.ambiguousBases.length > 0) {
    result.warnings.push(`Contains ambiguous bases: ${result.ambiguousBases.join(', ')}`);
  }
  if (result.invalidChars.length > 0) {
    result.errors.push(`Contains invalid characters: ${result.invalidChars.join(', ')}`);
  }
  if (result.cleanedLength === 0) {
    result.errors.push('No valid sequence data found');
  }

  return result;
}
