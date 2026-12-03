import { describe, expect, it } from 'vitest';
import { parseGenBank } from '@/lib/parsers/genbank';
import { overlappingFeatures } from '@/lib/bio/featureIntervals';
import { featureDensity, layoutLinearFeatures } from '@/lib/bio/linearLayout';
import { findCutSites } from '@/lib/enzymes/cutSiteFinder';
import type { RestrictionEnzyme } from '@/types/enzyme';

describe('five-megabase workload', () => {
  it('parses and queries 10,000 annotations without expanding every sequence row', () => {
    const bases = 'ATGC'.repeat(1_250_000);
    const features = Array.from({ length: 10_000 }, (_, i) =>
      `     gene            ${i * 499 + 1}..${i * 499 + 100}\n                     /gene="gene_${i}"`).join('\n');
    const origin = Array.from({ length: Math.ceil(bases.length / 60) }, (_, i) =>
      ` ${String(i * 60 + 1).padStart(9)} ${bases.slice(i * 60, i * 60 + 60)}`).join('\n');
    const input = `LOCUS       TESTGENOME        5000000 bp    DNA     circular BCT 01-JAN-2026\nFEATURES             Location/Qualifiers\n${features}\nORIGIN\n${origin}\n//`;
    const start = performance.now();
    const document = parseGenBank(input);
    const parseMs = performance.now() - start;
    const queryStart = performance.now();
    const visible = overlappingFeatures(document.features, document.sequence.length, 2_500_000, 2_510_000);
    const { placed } = layoutLinearFeatures(visible, 2_500_000, 10_000, 900);
    const density = featureDensity(overlappingFeatures(document.features, document.sequence.length, 0, document.sequence.length - 1), 0, document.sequence.length);
    const queryMs = performance.now() - queryStart;
    expect(document.sequence.length).toBe(5_000_000);
    expect(document.features).toHaveLength(10_000);
    expect(visible.length).toBeGreaterThan(0);
    expect(placed.length).toBeGreaterThan(0);
    expect(density.some(Boolean)).toBe(true);
    console.info(`Genome fixture: parse ${parseMs.toFixed(0)} ms, feature query/layout ${queryMs.toFixed(0)} ms`);
  }, 30_000);

  it('scans five million bases for a restriction motif', () => {
    const enzyme: RestrictionEnzyme = { name: 'EcoRI', recognitionSeq: 'GAATTC', cutTop: 1, cutBottom: 5, overhangType: '5prime', overhangSeq: 'AATT', overhangLength: 4, isCommon: true, suppliers: [], isoschizomers: [], isCommerciallyAvailable: true, recognitionLength: 6 };
    const bases = 'ATGC'.repeat(1_250_000);
    const start = performance.now();
    const sites = findCutSites(bases, enzyme, 'circular');
    console.info(`Genome fixture: EcoRI scan ${(performance.now() - start).toFixed(0)} ms`);
    expect(sites).toEqual([]);
  }, 30_000);
});
