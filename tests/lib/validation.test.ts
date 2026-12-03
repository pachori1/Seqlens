import { describe, it, expect } from 'vitest';
import { validateAndCleanSequence } from '../../src/lib/bio/validation';

describe('validation logic', () => {
  it('validates clean sequence', () => {
    const res = validateAndCleanSequence('ATGC');
    expect(res.isValid).toBe(true);
    expect(res.cleanedSequence).toBe('ATGC');
  });

  it('flags invalid chars', () => {
    const res = validateAndCleanSequence('ATGCZ');
    expect(res.isValid).toBe(false);
    expect(res.invalidChars).toContain('Z');
  });

  it('strips fasta headers and numbers', () => {
    const res = validateAndCleanSequence('>header\n123 ATGC \n456 ATGC');
    expect(res.cleanedSequence).toBe('ATGCATGC');
    expect(res.isValid).toBe(true);
  });
});
