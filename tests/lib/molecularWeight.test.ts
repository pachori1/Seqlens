import { describe, it, expect } from 'vitest';
import {
  molecularWeightDsDNA,
  molecularWeightSsDNA,
  molecularWeightRNA,
  formatMolecularWeight,
} from '../../src/lib/bio/molecularWeight';

describe('molecularWeight bio functions', () => {
  it('calculates dsDNA molecular weight', () => {
    expect(molecularWeightDsDNA(1000)).toBe(649000);
    expect(molecularWeightDsDNA(0)).toBe(0);
  });

  it('calculates ssDNA molecular weight with terminal groups', () => {
    const mw = molecularWeightSsDNA('ATGC');
    // A=313.2, T=304.2, G=329.2, C=289.2 => sum = 1235.8 + 61.96 = 1297.76
    expect(mw).toBeCloseTo(1297.76, 1);
  });

  it('calculates RNA molecular weight', () => {
    const mw = molecularWeightRNA('AUGC');
    expect(mw).toBeGreaterThan(1000);
  });

  it('formats molecular weight accurately with units', () => {
    expect(formatMolecularWeight(500)).toBe('500 Da');
    expect(formatMolecularWeight(1500)).toBe('1.5 kDa');
    expect(formatMolecularWeight(2500000)).toBe('2.50 MDa');
  });
});
