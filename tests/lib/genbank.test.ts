import { describe, it, expect } from 'vitest';
import { parseGenBank, parseGenBankRaw, genbankRecordToSequence } from '@/lib/parsers/genbank';
import { detectFormat } from '@/lib/parsers/sequenceDetector';

const MINI_GENBANK = `LOCUS       pTest                    500 bp    DNA     circular SYN 01-JAN-2024
DEFINITION  Test plasmid.
ACCESSION   pTest
FEATURES             Location/Qualifiers
     CDS             complement(100..400)
                     /gene="bla"
                     /product="beta-lactamase"
                     /label="AmpR"
     promoter        10..50
                     /label="T7 promoter"
ORIGIN
        1 atgaccatga ttacgccaag ctcgaaatta accctcacta aagggaacaa aagctgggtg
       61 gcgaatttga gctcgaattt gggcccgagg ccgcctcggc ctctgagcta ttccagaagt
      121 agtgaggagg cttttttgga ggcctaggct tttgcaaaag atcgatcaag agacaggatg
      181 aggatcgttt cgcatgattg aacaagatgg attgcacgca ggttctccgg ccgcttgggt
      241 ggagaggcta ttcggctatg actgggcaca acagacaatc ggctgctctg atgccgccgt
      301 gttccggctg tcagcgcaat ttggcgttcc ttatgcaggg gatcttgaag ttcctattct
      361 ctagaaagta taggaacttc gagcagggcg aaggccttcc gcggctgaag cagcgccatg
      421 ctgttgtggg cgccgaaata atgtctaagc atcctgacga taaagcccag tacatcttca
      481 agctatcaag ggtatttgcc
//
`;

describe('GenBank Parser', () => {
  it('detects GenBank format', () => {
    expect(detectFormat(MINI_GENBANK)).toBe('genbank');
  });

  it('parses GenBank to DNASequence', () => {
    const seq = parseGenBank(MINI_GENBANK);
    expect(seq.name).toBe('pTest');
    expect(seq.topology).toBe('circular');
    expect(seq.sequence.length).toBe(500);
    expect(seq.sequence).toMatch(/^[ATGC]+$/);

    expect(seq.features.length).toBe(2);

    const cds = seq.features[0];
    expect(cds.name).toBe('AmpR');
    expect(cds.type).toBe('resistance');
    expect(cds.strand).toBe('-');
    expect(cds.start).toBe(99);
    expect(cds.end).toBe(399);

    const promoter = seq.features[1];
    expect(promoter.name).toBe('T7 promoter');
    expect(promoter.type).toBe('promoter');
    expect(promoter.strand).toBe('+');
    expect(promoter.start).toBe(9);
    expect(promoter.end).toBe(49);
  });
});
