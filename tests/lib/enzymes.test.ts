import { describe, it, expect } from 'vitest';
import {
  recognitionToRegex,
  findCutSites,
  findAllCutSites,
  filterEnzymes,
  searchEnzymes,
  simulateDigest,
  COMMON_ENZYMES,
} from '../../src/lib/enzymes';
import type { RestrictionEnzyme } from '../../src/types/enzyme';

const MOCK_ECORI: RestrictionEnzyme = {
  name: 'EcoRI',
  recognitionSeq: 'GAATTC',
  cutTop: 1,
  cutBottom: 5,
  overhangType: '5prime',
  overhangSeq: 'AATT',
  overhangLength: 4,
  isCommon: true,
  suppliers: ['NEB', 'ThermoFisher'],
  isCommerciallyAvailable: true,
  recognitionLength: 6,
};

const MOCK_SMAI: RestrictionEnzyme = {
  name: 'SmaI',
  recognitionSeq: 'CCCGGG',
  cutTop: 3,
  cutBottom: 3,
  overhangType: 'blunt',
  overhangSeq: '',
  overhangLength: 0,
  isCommon: true,
  suppliers: ['NEB'],
  isCommerciallyAvailable: true,
  recognitionLength: 6,
};

const MOCK_KPNI: RestrictionEnzyme = {
  name: 'KpnI',
  recognitionSeq: 'GGTACC',
  cutTop: 5,
  cutBottom: 1,
  overhangType: '3prime',
  overhangSeq: 'GTAC',
  overhangLength: 4,
  isCommon: true,
  suppliers: ['NEB'],
  isCommerciallyAvailable: true,
  recognitionLength: 6,
};

const MOCK_TAQI: RestrictionEnzyme = {
  name: 'TaqI',
  recognitionSeq: 'TCGA',
  cutTop: 1,
  cutBottom: 3,
  overhangType: '5prime',
  overhangSeq: 'CG',
  overhangLength: 2,
  isCommon: false,
  suppliers: ['NEB'],
  isCommerciallyAvailable: true,
  recognitionLength: 4,
};

const MOCK_APOI: RestrictionEnzyme = {
  name: 'ApoI',
  recognitionSeq: 'RAATTY',
  cutTop: 1,
  cutBottom: 5,
  overhangType: '5prime',
  overhangSeq: 'AATT',
  overhangLength: 4,
  isCommon: false,
  suppliers: ['NEB'],
  isCommerciallyAvailable: false,
  recognitionLength: 6,
};

const MOCK_BSAI: RestrictionEnzyme = {
  name: 'BsaI', recognitionSeq: 'GGTCTC', cutTop: 7, cutBottom: 11,
  overhangType: '5prime', overhangSeq: 'NNNN', overhangLength: 4,
  isCommon: true, suppliers: [], isCommerciallyAvailable: true, recognitionLength: 6,
};

describe('Enzyme Bio Functions', () => {
  describe('recognitionToRegex', () => {
    it('creates accurate regex for standard palindrome', () => {
      expect(recognitionToRegex('GAATTC').test('GAATTC')).toBe(true);
      expect(recognitionToRegex('GAATTC').test('gaattc')).toBe(true);
      expect(recognitionToRegex('GAATTC').test('GGATCC')).toBe(false);
    });

    it('handles IUPAC degenerate bases R (A|G) and Y (C|T)', () => {
      expect(recognitionToRegex('RAATTY').test('AAATTC')).toBe(true);
      expect(recognitionToRegex('RAATTY').test('GAATTT')).toBe(true);
      expect(recognitionToRegex('RAATTY').test('CAATTC')).toBe(false);
    });
  });

  describe('findCutSites', () => {
    it('finds single EcoRI site on linear DNA with 5prime overhang', () => {
      const seq = 'NNNGAATTCNNN';
      const sites = findCutSites(seq, MOCK_ECORI, 'linear');
      expect(sites.length).toBe(1);
      expect(sites[0].position).toBe(3);
      expect(sites[0].topCut).toBe(4);
      expect(sites[0].bottomCut).toBe(8);
      expect(sites[0].overhang5).toBe('AATT');
    });

    it('finds blunt cut site for SmaI', () => {
      const seq = 'ATGCCCGGGTA';
      const sites = findCutSites(seq, MOCK_SMAI, 'linear');
      expect(sites.length).toBe(1);
      expect(sites[0].position).toBe(3);
      expect(sites[0].topCut).toBe(6);
      expect(sites[0].bottomCut).toBe(6);
    });

    it('finds 3prime overhang cut site for KpnI', () => {
      const seq = 'ACGGTACCTA';
      const sites = findCutSites(seq, MOCK_KPNI, 'linear');
      expect(sites.length).toBe(1);
      expect(sites[0].position).toBe(2);
      expect(sites[0].topCut).toBe(7);
      expect(sites[0].bottomCut).toBe(3);
      expect(sites[0].overhang3).toBe('GTAC');
    });

    it('handles circular wrap-around recognition sites', () => {
      // Sequence: TTC.....GAA (EcoRI site GAATTC splits across circular origin: GAA at end, TTC at start)
      const seq = 'TTCGGGGGGAA';
      const linearSites = findCutSites(seq, MOCK_ECORI, 'linear');
      expect(linearSites.length).toBe(0);

      const circularSites = findCutSites(seq, MOCK_ECORI, 'circular');
      expect(circularSites.length).toBe(1);
      expect(circularSites[0].position).toBe(8);
    });

    it('finds a reverse-strand Type IIS site with strand-correct boundaries', () => {
      const sites = findCutSites('AAA AAGAGACCTTTTT'.replace(' ', ''), MOCK_BSAI, 'linear');
      expect(sites).toHaveLength(1);
      expect(sites[0]).toMatchObject({ position: 5, strand: '-', topCut: 0, bottomCut: 4, overhang5: 'AAAA' });
    });

    it('does not wrap a Type IIS cut outside a linear molecule', () => {
      expect(findCutSites('GAGACCTTTTT', MOCK_BSAI, 'linear')).toHaveLength(0);
      const circular = findCutSites('GAGACCTTTTT', MOCK_BSAI, 'circular');
      expect(circular).toHaveLength(1);
      expect(circular[0].topCut).toBe(6);
      expect(circular[0].bottomCut).toBe(10);
    });
  });

  describe('findAllCutSites', () => {
    it('aggregates cut sites for multiple enzymes into map', () => {
      const seq = 'NNGAATTCNNCCCGGGNN';
      const enzymes = [MOCK_ECORI, MOCK_SMAI, MOCK_TAQI];
      const results = findAllCutSites(seq, enzymes, 'linear');

      expect(results.has('EcoRI')).toBe(true);
      expect(results.has('SmaI')).toBe(true);
      expect(results.has('TaqI')).toBe(false);
      expect(results.get('EcoRI')?.length).toBe(1);
      expect(results.get('SmaI')?.length).toBe(1);
    });
  });

  describe('filterEnzymes and searchEnzymes', () => {
    const allEnzymes = [MOCK_ECORI, MOCK_SMAI, MOCK_KPNI, MOCK_TAQI, MOCK_APOI];

    it('filters common enzymes', () => {
      const common = filterEnzymes(allEnzymes, 'common');
      expect(common.map((e) => e.name)).toEqual(['EcoRI', 'SmaI', 'KpnI']);
    });

    it('filters by recognition length (four-cutters and six-cutters)', () => {
      const sixCutters = filterEnzymes(allEnzymes, 'six-cutters');
      expect(sixCutters.map((e) => e.name)).toEqual(['EcoRI', 'SmaI', 'KpnI', 'ApoI']);

      const fourCutters = filterEnzymes(allEnzymes, 'four-cutters');
      expect(fourCutters.map((e) => e.name)).toEqual(['TaqI']);
    });

    it('filters blunt cutters', () => {
      const blunt = filterEnzymes(allEnzymes, 'blunt');
      expect(blunt.map((e) => e.name)).toEqual(['SmaI']);
    });

    it('filters commercial enzymes', () => {
      const comm = filterEnzymes(allEnzymes, 'commercial');
      expect(comm.map((e) => e.name)).toEqual(['EcoRI', 'SmaI', 'KpnI', 'TaqI']);
    });

    it('filters single cutters using cutSitesByName map', () => {
      const cutMap = new Map<string, number>([
        ['EcoRI', 1],
        ['SmaI', 2],
        ['KpnI', 0],
      ]);
      const singles = filterEnzymes(allEnzymes, 'single-cutters', cutMap);
      expect(singles.map((e) => e.name)).toEqual(['EcoRI']);
    });

    it('searches enzymes by name and recognition sequence', () => {
      const resName = searchEnzymes(allEnzymes, 'eco');
      expect(resName.map((e) => e.name)).toEqual(['EcoRI']);

      const resSeq = searchEnzymes(allEnzymes, 'CCCGGG');
      expect(resSeq.map((e) => e.name)).toEqual(['SmaI']);
    });

    it('includes standard common enzymes list', () => {
      expect(COMMON_ENZYMES.length).toBeGreaterThan(15);
      expect(COMMON_ENZYMES).toContain('EcoRI');
      expect(COMMON_ENZYMES).toContain('BamHI');
      expect(COMMON_ENZYMES).toContain('HindIII');
    });
  });

  describe('simulateDigest', () => {
    it('returns 1 uncut fragment for 0 cuts on linear sequence', () => {
      const seq = 'AAAAAAAAAAAAAAAAAAAA';
      const frags = simulateDigest(seq, [MOCK_ECORI], 'linear');
      expect(frags.length).toBe(1);
      expect(frags[0].size).toBe(20);
      expect(frags[0].enzymesUsed).toEqual([]);
    });

    it('simulates 1 cut on linear DNA yielding 2 fragments', () => {
      // 10 bases prefix + GAATTC (cut at +1 = pos 11) + 10 bases suffix = 26 bases total
      const seq = 'AAAAAAAAAAGAATTCAAAAAAAAAA';
      const frags = simulateDigest(seq, [MOCK_ECORI], 'linear');
      expect(frags.length).toBe(2);
      expect(frags[0].size + frags[1].size).toBe(seq.length);
    });

    it('simulates circular digestion with 1 cut yielding 1 full linearized fragment', () => {
      const seq = 'AAAAAAAAAAGAATTCAAAAAAAAAA';
      const frags = simulateDigest(seq, [MOCK_ECORI], 'circular');
      expect(frags.length).toBe(1);
      expect(frags[0].size).toBe(seq.length);
    });

    it('simulates circular digestion with 2 cuts yielding 2 fragments', () => {
      const seq = 'AAAGAATTCAAACCCGGGAAA';
      const frags = simulateDigest(seq, [MOCK_ECORI, MOCK_SMAI], 'circular');
      expect(frags.length).toBe(2);
      expect(frags[0].size + frags[1].size).toBe(seq.length);
    });
  });
});
