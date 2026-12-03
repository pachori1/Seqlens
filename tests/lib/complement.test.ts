import { describe, it, expect } from 'vitest';
import { complement, reverseComplement, complementBase, isValidDNABase, normalizeSequence } from '../../src/lib/bio/complement';

describe('complement logic', () => {
  it('complements sequence correctly', () => {
    expect(complement('ATGC')).toBe('TACG');
  });

  it('reverse complements sequence correctly', () => {
    expect(reverseComplement('ATGCAATTC')).toBe('GAATTGCAT');
  });

  it('handles ambiguous bases', () => {
    expect(complementBase('N')).toBe('N');
    expect(complementBase('R')).toBe('Y');
    expect(complementBase('S')).toBe('S');
  });

  it('checks valid DNA base', () => {
    expect(isValidDNABase('A')).toBe(true);
    expect(isValidDNABase('Z')).toBe(false);
  });

  it('normalizes sequence', () => {
    expect(normalizeSequence(' a t g 1 2\n c ')).toBe('ATGC');
  });
});
