import { describe, expect, it } from 'vitest';
import { spliceSequence } from '../../src/lib/bio/sequenceEdits';
import type { DNASequence } from '../../src/types/sequence';

const document: DNASequence = {
  id: 'test', name: 'Test', sequence: 'ACGTACGT', topology: 'linear',
  features: [{ id:'f', name:'feature', type:'CDS', start:2, end:5, strand:'+', color:'#fff', notes:'', qualifiers:{}, translation:'M' }],
  description:'', accession:'', source:'file', organism:'', createdAt:new Date(0), updatedAt:new Date(0),
};

describe('sequence edits and annotation positions', () => {
  it('moves a feature after bases are inserted before it', () => {
    const next = spliceSequence(document, 0, 0, 'AA');
    expect(next.sequence).toBe('AAACGTACGT');
    expect([next.features[0].start, next.features[0].end]).toEqual([4, 7]);
    expect(next.features[0].translation).toBeUndefined();
  });
  it('expands a feature when inserting within it', () => {
    const next = spliceSequence(document, 4, 0, 'TT');
    expect([next.features[0].start, next.features[0].end]).toEqual([2, 7]);
  });
  it('trims a feature and shifts following bases on deletion', () => {
    const next = spliceSequence(document, 3, 2, '');
    expect(next.sequence).toBe('ACGCGT');
    expect([next.features[0].start, next.features[0].end]).toEqual([2, 3]);
  });
  it('removes a fully deleted feature', () => {
    expect(spliceSequence(document, 2, 4, '').features).toHaveLength(0);
  });
  it('rejects invalid edit ranges and bases', () => {
    expect(() => spliceSequence(document, 10, 0, 'A')).toThrow(RangeError);
    expect(() => spliceSequence(document, 0, 0, 'X')).toThrow();
  });
});
