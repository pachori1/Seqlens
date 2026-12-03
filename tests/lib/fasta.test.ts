import { describe, it, expect } from 'vitest';
import { parseFasta, parseMultiFasta, isFasta } from '@/lib/parsers/fasta';
import { detectFormat } from '@/lib/parsers/sequenceDetector';

describe('FASTA Parser', () => {
  it('detects FASTA format correctly', () => {
    expect(isFasta('>seq1\nATGC')).toBe(true);
    expect(isFasta('ATGCATGC')).toBe(false);
    expect(detectFormat('>seq\nATGC')).toBe('fasta');
    expect(detectFormat('ATGCATGCATGC')).toBe('raw');
  });

  it('parses a single FASTA sequence', () => {
    const seq = parseFasta('>pUC19 cloning vector\nATGCATGCATGC');
    expect(seq.name).toBe('pUC19');
    expect(seq.description).toBe('cloning vector');
    expect(seq.sequence).toBe('ATGCATGCATGC');
    expect(seq.topology).toBe('linear');
    expect(seq.source).toBe('file');
    expect(seq.features).toEqual([]);
  });

  it('handles line-wrapped sequences', () => {
    const seq = parseFasta('>seq1\nATGC\nATGC');
    expect(seq.sequence).toBe('ATGCATGC');
  });

  it('parses multi-FASTA files', () => {
    const multi = '>seq1\nATGC\n>seq2\nCGTA';
    const sequences = parseMultiFasta(multi);
    expect(sequences.length).toBe(2);
    expect(sequences[0].name).toBe('seq1');
    expect(sequences[0].sequence).toBe('ATGC');
    expect(sequences[1].name).toBe('seq2');
    expect(sequences[1].sequence).toBe('CGTA');
  });
  it('rejects protein and prevents silent multi-record concatenation', () => {
    expect(() => parseFasta('>protein\nMTEYKLVVVGAGGVGKSALTIQLIQ')).toThrow('DNA bases');
    expect(() => parseFasta('>a\nATGC\n>b\nTATA')).toThrow('multiple records');
  });
  it('converts RNA U to T with a visible import warning', () => {
    const record = parseFasta('>rna\nAUGC');
    expect(record.sequence).toBe('ATGC');
    expect(record.importWarnings?.[0]).toContain('converted');
  });
});
