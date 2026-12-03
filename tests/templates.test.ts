import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { POPULAR_PLASMIDS } from '@/lib/data/popularPlasmids';
import { parseGenBank } from '@/lib/parsers/genbank';

const TEMPLATE_FILENAMES: Record<string, string> = {
  'puc19': 'pUC19.gb',
  'pet-28a': 'pET-28a.gb',
  'pcdna3.1': 'pcDNA3.1.gb',
  'pgex-4t-1': 'pGEX-4T-1.gb',
  'pbr322': 'pBR322.gb',
  'pacyc184': 'pACYC184.gb',
  'pbluescript-sk-plus': 'pBluescript.gb',
};

const EXPECTED_FILES = [
  'pUC19.gb',
  'pET-28a.gb',
  'pcDNA3.1.gb',
  'pGEX-4T-1.gb',
  'pBR322.gb',
  'pACYC184.gb',
  'pBluescript.gb',
  'manifest.json',
];

const TEMPLATES_DIR = path.resolve(__dirname, '../public/data/templates');

describe('Legacy template safety and read-only verification', () => {
  it('keeps the interface demo clearly labeled and within sequence bounds', async () => {
    const { DEMO_SEQUENCE } = await import('@/lib/data/demoSequence');
    expect(DEMO_SEQUENCE.name).toContain('demo');
    expect(DEMO_SEQUENCE.accession).toBe('');
    expect(DEMO_SEQUENCE.features.every((feature) => feature.start >= 0 && feature.end < DEMO_SEQUENCE.sequence.length)).toBe(true);
  });

  it('finds all 8 legacy template files without rewriting them', () => {
    const files = fs.readdirSync(TEMPLATES_DIR);
    for (const expected of EXPECTED_FILES) {
      expect(files).toContain(expected);
      const filePath = path.join(TEMPLATES_DIR, expected);
      const stats = fs.statSync(filePath);
      expect(stats.size).toBeGreaterThan(0);
    }
    expect(files.filter((f) => EXPECTED_FILES.includes(f)).length).toBe(8);
  });

  it('validates manifest.json structure and contents', () => {
    const manifestPath = path.join(TEMPLATES_DIR, 'manifest.json');
    const content = fs.readFileSync(manifestPath, 'utf-8');
    const manifest = JSON.parse(content);

    expect(manifest.version).toBe('1.0.0');
    expect(manifest.total).toBe(7);
    expect(manifest.templates).toHaveLength(7);

    for (const item of manifest.templates) {
      expect(item.id).toBeDefined();
      expect(item.name).toBeDefined();
      expect(item.filename).toBeDefined();
      expect(item.path).toBeDefined();
      expect(item.size).toBeGreaterThan(0);
      expect(item.sequenceLength).toBeGreaterThan(0);
      expect(item.topology).toBe('circular');

      // Verify the referenced template file actually exists on disk
      const targetFile = path.join(TEMPLATES_DIR, item.filename);
      expect(fs.existsSync(targetFile)).toBe(true);
    }
  });

  describe('Verifies all 7 plasmid .gb files parse back accurately via parseGenBank', () => {
    for (const plasmid of POPULAR_PLASMIDS) {
      const filename = TEMPLATE_FILENAMES[plasmid.id];

      it(`successfully round-trips ${plasmid.name} (${filename})`, () => {
        const filePath = path.join(TEMPLATES_DIR, filename);
        expect(fs.existsSync(filePath)).toBe(true);

        const gbContent = fs.readFileSync(filePath, 'utf-8');

        // Check GenBank structure
        expect(gbContent).toContain('LOCUS       ');
        expect(gbContent).toContain('ORIGIN');
        expect(gbContent).toContain('//');

        // Parse with GenBank parser
        const parsed = parseGenBank(gbContent);

        // Verify sequence
        expect(parsed.sequence).toBe(plasmid.sequence.sequence);
        expect(parsed.sequence.length).toBe(plasmid.sequence.sequence.length);

        // Verify topology
        expect(parsed.topology).toBe(plasmid.sequence.topology);

        // Legacy template records are incomplete. The importer must surface and skip invalid annotations.
        const validFeatures = plasmid.sequence.features.filter((feature) => feature.start >= 0 && feature.end < plasmid.sequence.sequence.length);
        expect(parsed.features.length).toBe(validFeatures.length);
        if (validFeatures.length !== plasmid.sequence.features.length) expect(parsed.importWarnings?.length).toBeGreaterThan(0);

        // Verify each feature start, end, and strand
        for (let i = 0; i < validFeatures.length; i++) {
          const expectedFeat = validFeatures[i];
          const parsedFeat = parsed.features[i];

          expect(parsedFeat.name).toBe(expectedFeat.name);
          expect(parsedFeat.start).toBe(expectedFeat.start);
          expect(parsedFeat.end).toBe(expectedFeat.end);
          expect(parsedFeat.strand).toBe(expectedFeat.strand);
        }
      });
    }
  });
});
