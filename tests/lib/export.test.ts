import { describe, it, expect } from 'vitest';
import type { DNASequence } from '@/types/sequence';
import { exportToGenBank } from '@/lib/export/exportGenBank';
import { exportToFasta, exportToProteinFasta } from '@/lib/export/exportFasta';
import { prepareSvgString } from '@/lib/export/exportSvg';
import { parseGenBank } from '@/lib/parsers/genbank';
import { parseFasta } from '@/lib/parsers/fasta';

const TEST_SEQ: DNASequence = {
  id: 'test-1',
  name: 'pExportTest',
  sequence: 'ATGACCATGATTACGCCAAGCTCGAATTTGGGCCCCGAGGCCGCCTCGGCCTCTGAGCTATTCCAGAAGTAG',
  topology: 'circular',
  features: [
    {
      id: 'f1',
      name: 'lacZ_alpha',
      type: 'CDS',
      start: 0,
      end: 32,
      strand: '+',
      color: '#39D353',
      notes: 'beta-galactosidase alpha fragment',
      qualifiers: {
        gene: ['lacZ'],
        product: ['LacZ alpha peptide']
      },
      translation: 'MTMITPSSNLGPRRRLLSS'
    },
    {
      id: 'f2',
      name: 'terminator_1',
      type: 'terminator',
      start: 40,
      end: 70,
      strand: '-',
      color: '#FF7B72',
      notes: 'synthetic terminator',
      qualifiers: {}
    }
  ],
  description: 'Test plasmid for export functionality',
  accession: 'EX_001',
  organism: 'Escherichia coli',
  source: 'file',
  createdAt: new Date('2026-01-01'),
  updatedAt: new Date('2026-08-28')
};

describe('GenBank Exporter', () => {
  it('generates valid GenBank format string', () => {
    const gbString = exportToGenBank(TEST_SEQ);
    expect(gbString).toContain('LOCUS       pExportTest');
    expect(gbString).toContain('72 bp');
    expect(gbString).toContain('circular');
    expect(gbString).toContain('SYN');
    expect(gbString).toContain('DEFINITION  Test plasmid for export functionality');
    expect(gbString).toContain('ACCESSION   EX_001');
    expect(gbString).toContain('VERSION     EX_001.1');
    expect(gbString).toContain('ORGANISM  Escherichia coli');
    expect(gbString).toContain('FEATURES             Location/Qualifiers');
    expect(gbString).toContain('CDS             1..33');
    expect(gbString).toContain('/label="lacZ_alpha"');
    expect(gbString).toContain('/note="beta-galactosidase alpha fragment"');
    expect(gbString).toContain('terminator      complement(41..71)');
    expect(gbString).toContain('ORIGIN');
    expect(gbString).toContain('//');
  });

  it('can round-trip through parseGenBank', () => {
    const gbString = exportToGenBank(TEST_SEQ);
    const parsed = parseGenBank(gbString);

    expect(parsed.name).toBe('pExportTest');
    expect(parsed.sequence).toBe(TEST_SEQ.sequence);
    expect(parsed.topology).toBe('circular');
    expect(parsed.features.length).toBe(2);

    const f1 = parsed.features[0];
    expect(f1.name).toBe('lacZ_alpha');
    expect(f1.start).toBe(0);
    expect(f1.end).toBe(32);
    expect(f1.strand).toBe('+');

    const f2 = parsed.features[1];
    expect(f2.name).toBe('terminator_1');
    expect(f2.start).toBe(40);
    expect(f2.end).toBe(70);
    expect(f2.strand).toBe('-');
  });

  it('handles linear sequences with long qualifiers', () => {
    const linearSeq: DNASequence = {
      ...TEST_SEQ,
      topology: 'linear',
      features: [
        {
          id: 'long-feat',
          name: 'Very long feature with extra description',
          type: 'CDS',
          start: 0,
          end: 10,
          strand: '+',
          color: '#39D353',
          notes: 'This is an extremely long note that should be wrapped across multiple lines according to the standard GenBank line length rules of 80 characters max.',
          qualifiers: {},
          translation: 'MSIQHFRVALIPFFAAFCLPVFAHPETLVKVKDAEDQLGARVGYIELDLNSGKILESFRPEERFPMMSTFKVLLCGAVLSRVDAGQEQLGRRIHYSQNDLVEYSPVTEKHLTDGMTVRELCSAAITMSDNTAANLLLTTIGGPKELTAFLHNMGDHVTRLDRWEPELNEAIPNDERDTTMPAAMATTLRKLLTGELLTLASRQQLIDWMEADKVAGPLLRSALPAGWFIADKSGAGERGSRGIIAALGPDGKPSRIVVIYTTGSQATMDERNRQIAEIGASLIKHW'
        }
      ]
    };

    const gb = exportToGenBank(linearSeq);
    expect(gb).toContain('linear');
    expect(gb).toContain('/translation="MSIQHFRVALIPFFAAFCLPVFAHPETLVK');
    expect(gb).toContain('ELDLNSGKILESFRPEERFPMMSTFKVLLCGAVLSRVDAGQEQLGRRIHYSQNDLVEYS');
  });
});

describe('FASTA Exporter', () => {
  it('generates valid FASTA string with header and wrapped sequence', () => {
    const fastaString = exportToFasta(TEST_SEQ, 30);
    expect(fastaString).toContain('>pExportTest Test plasmid for export functionality length=72 topology=circular');
    const lines = fastaString.trim().split('\n');
    expect(lines.length).toBe(4); // 1 header + 3 chunks of 30, 30, 12
    expect(lines[1].length).toBe(30);
    expect(lines[2].length).toBe(30);
    expect(lines[3].length).toBe(12);

    const parsed = parseFasta(fastaString);
    expect(parsed.name).toBe('pExportTest');
    expect(parsed.sequence).toBe(TEST_SEQ.sequence);
  });

  it('exports CDS annotations to protein FASTA', () => {
    const protFasta = exportToProteinFasta(TEST_SEQ);
    expect(protFasta).toContain('>pExportTest_lacZ_alpha');
    expect(protFasta).toContain('MTMITPSSNLGPRRRLLSS');
  });
});

describe('SVG Exporter', () => {
  it('prepares and resolves SVG XML strings', () => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '500');
    svg.setAttribute('height', '500');
    const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circle.setAttribute('fill', 'var(--blue)');
    svg.appendChild(circle);

    const result = prepareSvgString(svg, '#0D1117');
    expect(result).toContain('<?xml version="1.0" encoding="UTF-8" standalone="no"?>');
    expect(result).toContain('<svg');
    expect(result).toContain('#58A6FF'); // var(--blue) resolved
    expect(result).toContain('xmlns="http://www.w3.org/2000/svg"');
  });
});
