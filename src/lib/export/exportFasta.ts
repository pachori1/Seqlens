import type { DNASequence } from '@/types/sequence';
import { translateDNA } from '@/lib/bio/translation';
import { reverseComplement } from '@/lib/bio/complement';

/**
 * Generates a FASTA formatted string from a DNASequence object.
 *
 * @param seq - The DNA sequence to export.
 * @param lineLength - Maximum number of sequence characters per line (default 70).
 * @returns FASTA formatted string.
 */
export function exportToFasta(seq: DNASequence, lineLength = 70): string {
  const descPart = seq.description ? ` ${seq.description}` : '';
  const header = `>${seq.name}${descPart} length=${seq.sequence.length} topology=${seq.topology}`;

  const lines: string[] = [header];
  const dna = seq.sequence;

  for (let i = 0; i < dna.length; i += lineLength) {
    lines.push(dna.slice(i, i + lineLength));
  }

  return lines.join('\n') + '\n';
}

/**
 * Generates a protein FASTA (.faa) formatted string from the CDS annotations of a DNASequence.
 *
 * @param seq - The DNA sequence containing features.
 * @param lineLength - Maximum number of sequence characters per line (default 70).
 * @returns Protein FASTA formatted string.
 */
export function exportToProteinFasta(seq: DNASequence, lineLength = 70): string {
  const cdsFeatures = (seq.features || []).filter(
    (f) => f.type === 'CDS' || (f.type as string) === 'sig_peptide' || (f.type as string) === 'mat_peptide' || !!f.translation
  );

  if (cdsFeatures.length === 0) {
    // If no explicit CDS annotations, translate the entire sequence in frame 0 as fallback
    const protein = translateDNA(seq.sequence, 0);
    const header = `>${seq.name}_whole_translation [translation_frame=0] [length=${protein.length}]`;
    const lines: string[] = [header];
    for (let i = 0; i < protein.length; i += lineLength) {
      lines.push(protein.slice(i, i + lineLength));
    }
    return lines.join('\n') + '\n';
  }

  const entries: string[] = [];

  for (const feature of cdsFeatures) {
    let protein = feature.translation || '';
    if (!protein) {
      let subseq = seq.sequence.slice(feature.start, feature.end + 1);
      if (feature.strand === '-') {
        subseq = reverseComplement(subseq);
      }
      protein = translateDNA(subseq, 0);
    }

    if (!protein) continue;

    const featName = feature.name || 'unnamed_CDS';
    const strandStr = feature.strand === '-' ? 'complement' : 'forward';
    const header = `>${seq.name}_${featName.replace(/\s+/g, '_')} [gene=${featName}] [location=${feature.start + 1}..${feature.end + 1}] [strand=${strandStr}] [length=${protein.length}]`;

    const lines: string[] = [header];
    for (let i = 0; i < protein.length; i += lineLength) {
      lines.push(protein.slice(i, i + lineLength));
    }
    entries.push(lines.join('\n'));
  }

  return entries.join('\n\n') + '\n';
}
