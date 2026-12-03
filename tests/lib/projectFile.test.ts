import { describe, expect, it } from 'vitest';
import { exportProjectFile, importProjectFile } from '@/lib/storage/projectFile';
import type { DNASequence } from '@/types/sequence';

const document: DNASequence = {
  id: 'test', name: 'joined', sequence: 'ATGCATGCATGC', topology: 'circular',
  features: [{ id: 'f', name: 'joined gene', type: 'gene', start: 9, end: 2, strand: '-', color: '#123456', notes: 'test', qualifiers: { gene: ['x'] }, segments: [{ start: 9, end: 11 }, { start: 0, end: 2 }] }],
  description: '', accession: '', source: 'file', organism: '', createdAt: new Date('2026-01-01'), updatedAt: new Date('2026-01-02'),
};

describe('SeqLens project backup', () => {
  it('restores sequence, joined locations, colors, qualifiers and dates', () => {
    const restored = importProjectFile(exportProjectFile(document));
    expect(restored.sequence).toBe(document.sequence);
    expect(restored.features[0]).toEqual(document.features[0]);
    expect(restored.createdAt).toEqual(document.createdAt);
  });
  it('rejects a segment outside the molecule', () => {
    const project = JSON.parse(exportProjectFile(document));
    project.document.features[0].segments[0].end = 12;
    expect(() => importProjectFile(JSON.stringify(project))).toThrow('invalid feature coordinates');
  });
});
