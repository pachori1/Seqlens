import { describe, expect, it } from 'vitest';
import { featureDensity, layoutLinearFeatures } from '@/lib/bio/linearLayout';
import type { Feature } from '@/types/sequence';

const feature = (id: string): Feature => ({ id, name: id, type: 'gene', start: 0, end: 1, strand: '+', color: '#fff', notes: '', qualifiers: {} });

describe('linear feature layout', () => {
  it('keeps overlapping annotations in separate lanes and counts lane overflow', () => {
    const items = [
      { feature: feature('a'), interval: { start: 0, end: 20 } },
      { feature: feature('b'), interval: { start: 10, end: 30 } },
      { feature: feature('c'), interval: { start: 10, end: 30 } },
      { feature: feature('d'), interval: { start: 50, end: 60 } },
    ];
    const { placed, overflow } = layoutLinearFeatures(items, 0, 100, 100, 2);
    expect(placed.map(({ feature, lane }) => [feature.id, lane])).toEqual([['a', 0], ['b', 1], ['d', 0]]);
    expect(overflow).toBe(1);
  });

  it('shows all segments in density bins at low zoom', () => {
    expect(featureDensity([{ interval: { start: 0, end: 49 } }, { interval: { start: 25, end: 75 } }], 0, 100, 4)).toEqual([1, 2, 1, 1]);
  });
});
