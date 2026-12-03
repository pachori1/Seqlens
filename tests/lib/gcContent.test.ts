import { describe, it, expect } from 'vitest';
import { gcContent, gcContentSlidingWindow, baseComposition } from '../../src/lib/bio/gcContent';

describe('gcContent logic', () => {
  it('calculates gc content', () => {
    expect(gcContent('ATGC')).toBe(0.5);
    expect(gcContent('AAAA')).toBe(0.0);
    expect(gcContent('GGGG')).toBe(1.0);
  });

  it('calculates sliding window', () => {
    const window = gcContentSlidingWindow('ATGCATGC', 4, 4);
    expect(window.length).toBe(2);
    expect(window[0].gc).toBe(0.5);
    expect(window[1].gc).toBe(0.5);
  });

  it('counts base composition', () => {
    const comp = baseComposition('ATGCATGC');
    expect(comp.A).toBe(2);
    expect(comp.T).toBe(2);
    expect(comp.G).toBe(2);
    expect(comp.C).toBe(2);
  });
});
