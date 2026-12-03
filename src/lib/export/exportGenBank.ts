import type { DNASequence } from '@/types/sequence';

/**
 * Formats a Date into standard GenBank DD-MON-YYYY format (e.g. 28-AUG-2026).
 */
function formatGenBankDate(date?: Date | string): string {
  const d = date ? new Date(date) : new Date();
  const validDate = isNaN(d.getTime()) ? new Date() : d;
  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const day = String(validDate.getDate()).padStart(2, '0');
  const month = months[validDate.getMonth()];
  const year = validDate.getFullYear();
  return `${day}-${month}-${year}`;
}

/**
 * Wraps a qualifier key-value pair to stay within standard GenBank line lengths.
 */
function formatQualifier(key: string, value: string): string[] {
  const prefix = '                     ';
  if (value === 'true' || value === '') {
    return [`${prefix}/${key}`];
  }

  const full = `${prefix}/${key}="${value}"`;
  if (full.length <= 80) {
    return [full];
  }

  const lines: string[] = [];
  let remaining = `/${key}="${value}"`;
  const maxPerLine = 80 - prefix.length;

  lines.push(prefix + remaining.slice(0, maxPerLine));
  remaining = remaining.slice(maxPerLine);

  while (remaining.length > 0) {
    lines.push(prefix + remaining.slice(0, maxPerLine));
    remaining = remaining.slice(maxPerLine);
  }

  return lines;
}

/**
 * Generates a valid GenBank flat file string from a DNASequence object.
 *
 * @param seq - The DNA sequence to export.
 * @returns GenBank flat file formatted string.
 */
export function exportToGenBank(seq: DNASequence): string {
  const lines: string[] = [];

  // 1. LOCUS Line
  const locusName = (seq.name || 'UNTITLED')
    .replace(/\s+/g, '_')
    .slice(0, 16)
    .padEnd(16, ' ');
  const lengthStr = `${seq.sequence.length} bp`.padStart(11, ' ');
  const topologyStr = seq.topology === 'circular' ? 'circular' : 'linear  ';
  const division = 'SYN';
  const dateStr = formatGenBankDate(seq.updatedAt || seq.createdAt);

  lines.push(`LOCUS       ${locusName} ${lengthStr}    DNA     ${topologyStr} ${division} ${dateStr}`);

  // 2. DEFINITION Line
  const definition = seq.description || `${seq.name || 'Untitled sequence'}.`;
  lines.push(`DEFINITION  ${definition}`);

  // 3. ACCESSION Line
  const accession = seq.accession || (seq.name || 'unknown').replace(/\s+/g, '_');
  lines.push(`ACCESSION   ${accession}`);

  // 4. VERSION Line
  lines.push(`VERSION     ${accession}.1`);

  // 5. KEYWORDS Line
  lines.push('KEYWORDS    .');

  // 6. SOURCE / ORGANISM Lines
  const organism = seq.organism || 'synthetic DNA construct';
  lines.push(`SOURCE      ${organism}`);
  lines.push(`  ORGANISM  ${organism}`);
  lines.push('            .');

  // 7. FEATURES Section
  lines.push('FEATURES             Location/Qualifiers');

  const features = seq.features || [];
  for (const feature of features) {
    const featureType = (feature.originalType || feature.type || 'misc_feature').slice(0, 15);
    const keyPadded = ('     ' + featureType).padEnd(21, ' ');
    const locStart = feature.start + 1;
    const locEnd = feature.end + 1;
    const segments = feature.segments?.length ? feature.segments : [{ start: feature.start, end: feature.end }];
    const segmentLocations = segments.map((segment) => `${segment.isPartial5 ? '<' : ''}${segment.start + 1}..${segment.isPartial3 ? '>' : ''}${segment.end + 1}`);
    const location = segmentLocations.length > 1 ? `join(${segmentLocations.join(',')})` : segmentLocations[0] || `${locStart}..${locEnd}`;
    const locStr = feature.strand === '-' ? `complement(${location})` : location;

    lines.push(`${keyPadded}${locStr}`);

    const emittedKeys = new Set<string>();

    if (feature.name) {
      lines.push(...formatQualifier('label', feature.name));
      emittedKeys.add('label');
    }

    if (feature.notes) {
      lines.push(...formatQualifier('note', feature.notes));
      emittedKeys.add('note');
    }

    if (feature.translation) {
      lines.push(...formatQualifier('translation', feature.translation));
      emittedKeys.add('translation');
    }

    // Process any additional qualifiers from record
    if (feature.qualifiers) {
      for (const [key, values] of Object.entries(feature.qualifiers)) {
        const lowerKey = key.toLowerCase();
        if (emittedKeys.has(lowerKey)) continue;

        const valArray = Array.isArray(values) ? values : [values];
        for (const val of valArray) {
          if (val !== undefined && val !== null) {
            lines.push(...formatQualifier(key, String(val)));
          }
        }
      }
    }
  }

  // 8. ORIGIN Section
  lines.push('ORIGIN');
  const seqLower = seq.sequence.toLowerCase();
  for (let i = 0; i < seqLower.length; i += 60) {
    const lineNum = (i + 1).toString().padStart(9, ' ');
    const chunk = seqLower.slice(i, i + 60);
    const blocks: string[] = [];
    for (let b = 0; b < chunk.length; b += 10) {
      blocks.push(chunk.slice(b, b + 10));
    }
    lines.push(`${lineNum} ${blocks.join(' ')}`);
  }

  // 9. End delimiter
  lines.push('//\n');

  return lines.join('\n');
}
