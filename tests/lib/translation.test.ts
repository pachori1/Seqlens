import { describe, it, expect } from 'vitest';
import { translateCodon, translateDNA, translateAll3Frames, isStopCodon } from '../../src/lib/bio/translation';

describe('translation logic', () => {
  it('translates codon', () => {
    expect(translateCodon('ATG')).toBe('M');
    expect(translateCodon('TAA')).toBe('*');
    expect(translateCodon('XYZ')).toBe('?');
  });

  it('translates full sequence', () => {
    expect(translateDNA('ATGGCC')).toBe('MA');
    expect(translateDNA('ATGGCC', 1)).toBe('W');
  });

  it('translates all 3 frames', () => {
    // 'ATGCCATGG' — 9 chars, each frame has 3 codons
    // frame 0: ATG=M, CCA=P, TGG=W  → 'MPW'
    // frame 1: TGC=C, CAT=H, GG(2 chars, skip) → 'CH'  (translateDNAFull stops at incomplete codons)
    // frame 2: GCC=A, ATG=M, G(1 char, skip) → 'AM'
    const frames = translateAll3Frames('ATGCCATGG');
    expect(frames[0]).toBe('MPW');
    expect(frames[1]).toBe('CH');
    expect(frames[2]).toBe('AM');
  });

  it('identifies stop codon', () => {
    expect(isStopCodon('TAA')).toBe(true);
    expect(isStopCodon('ATG')).toBe(false);
  });
});
