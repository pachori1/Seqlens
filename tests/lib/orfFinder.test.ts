import { describe, it, expect } from 'vitest';
import { findORFs } from '../../src/lib/bio/orfFinder';

describe('orfFinder logic', () => {
  it('finds simple ORF', () => {
    const orfs = findORFs('ATGCGATAA', { minLength: 9 });
    expect(orfs.length).toBe(1);
    expect(orfs[0].proteinSequence).toBe('MR');
    expect(orfs[0].startCodon).toBe('ATG');
    expect(orfs[0].stopCodon).toBe('TAA');
    expect(orfs[0].strand).toBe('+');
  });

  it('filters by min length', () => {
    const orfs = findORFs('ATGCGATAA', { minLength: 300 });
    expect(orfs.length).toBe(0);
  });

  it('finds no ORFs if no ATG', () => {
    const orfs = findORFs('CCCCCCCCC', { minLength: 3 });
    expect(orfs.length).toBe(0);
  });

  it('finds reverse strand ORFs', () => {
    // Reverse complement of TTATCGCAT is ATGCGATAA
    const orfs = findORFs('TTATCGCAT', { minLength: 9 });
    expect(orfs.some((o) => o.strand === '-')).toBe(true);
  });

  it('handles circular sequences wrapping across origin', () => {
    const orfs = findORFs('CGATAACCCATG', { minLength: 9, topology: 'circular' });
    expect(orfs.length).toBeGreaterThan(0);
    expect(orfs[0].start).toBe(9);
    expect(orfs[0].end).toBe(5);
  });
});
