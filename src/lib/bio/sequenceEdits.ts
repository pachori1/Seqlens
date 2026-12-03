import type { DNASequence, Feature } from '@/types/sequence';
import { featureIntervals } from './featureIntervals';

/** Splice a zero-based inclusive base range and update feature locations in the same document. */
export function spliceSequence(sequence: DNASequence, start: number, deleteCount: number, insertedBases: string): DNASequence {
  const oldLength = sequence.sequence.length;
  if (!Number.isInteger(start) || !Number.isInteger(deleteCount) || start < 0 || start > oldLength || deleteCount < 0 || start + deleteCount > oldLength) {
    throw new RangeError('Sequence edit is outside the document');
  }
  const inserted = insertedBases.toUpperCase();
  if (!/^[ACGTRYKMSWBDHVN]*$/.test(inserted)) throw new Error('Only IUPAC DNA bases can be inserted');
  if (deleteCount === 0 && inserted.length === 0) return sequence;
  const deleteEnd = start + deleteCount;
  const transform = (interval: { start: number; end: number }) => {
    let s = interval.start;
    let e = interval.end;
    if (deleteCount > 0) {
      if (e < start) {
        // The feature is before the deletion.
      } else if (s >= deleteEnd) {
        s -= deleteCount; e -= deleteCount;
      } else {
        const survivingLeft = Math.max(0, start - s);
        const survivingRight = Math.max(0, e - deleteEnd + 1);
        if (survivingLeft + survivingRight === 0 && inserted.length === 0) return null;
        s = Math.min(s, start);
        e = s + survivingLeft + survivingRight - 1;
      }
    }
    if (inserted.length > 0) {
      if (start <= s && interval.start >= deleteEnd) { s += inserted.length; e += inserted.length; }
      else if (s < start && e >= start - 1) e += inserted.length;
      else if (interval.start <= start && interval.end >= deleteEnd - 1 && deleteCount > 0) e += inserted.length;
    }
    return { start: s, end: e };
  };
  const features = sequence.features.flatMap((feature): Feature[] => {
    const parts = featureIntervals(feature, oldLength).map(transform).filter((part): part is { start: number; end: number } => part !== null && part.end >= part.start);
    if (!parts.length) return [];
    return [{ ...feature, start: parts[0].start, end: parts[parts.length - 1].end, segments: feature.segments ? parts : undefined, translation: undefined }];
  });
  return {
    ...sequence,
    sequence: sequence.sequence.slice(0, start) + inserted + sequence.sequence.slice(deleteEnd),
    features,
    updatedAt: new Date(),
  };
}
