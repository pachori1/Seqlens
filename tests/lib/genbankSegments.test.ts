import { describe, expect, it } from 'vitest';
import { parseGenBank } from '../../src/lib/parsers/genbank';
import { exportToGenBank } from '../../src/lib/export/exportGenBank';
import { featureLength } from '../../src/lib/bio/featureIntervals';

const joined = `LOCUS       join_test        30 bp    DNA     linear   SYN 16-OCT-2026
DEFINITION  Joined feature fixture.
ACCESSION   TEST123
  ORGANISM  Test organism
FEATURES             Location/Qualifiers
     gene            complement(join(3..7,20..25))
                     /gene="long_name_that_must_not_be_truncated"
                     /note="joined interval"
ORIGIN
        1 acgtacgtac gtacgtacgt acgtacgtac
//
`;

describe('GenBank segment preservation', () => {
  it('preserves all joined intervals and metadata through export', () => {
    const document = parseGenBank(joined);
    expect(document.description).toBe('Joined feature fixture.');
    expect(document.accession).toBe('TEST123');
    expect(document.organism).toBe('Test organism');
    expect(document.features[0].type).toBe('gene');
    expect(document.features[0].name).toBe('long_name_that_must_not_be_truncated');
    expect(document.features[0].segments).toEqual([{start:2,end:6,isPartial5:false,isPartial3:false},{start:19,end:24,isPartial5:false,isPartial3:false}]);
    expect(featureLength(document.features[0], 30)).toBe(11);
    const again = parseGenBank(exportToGenBank(document));
    expect(again.features[0].segments).toEqual(document.features[0].segments);
    expect(again.features[0].strand).toBe('-');
  });
  it('accepts complement on each joined segment and reports unsupported locations', () => {
    const text = joined.replace('complement(join(3..7,20..25))', 'join(complement(3..7),complement(20..25))\n     misc_feature    10^11');
    const document = parseGenBank(text);
    expect(document.features).toHaveLength(1);
    expect(document.features[0].strand).toBe('-');
    expect(document.features[0].segments).toHaveLength(2);
    expect(document.importWarnings?.[0]).toContain('1 feature(s)');
  });
});
