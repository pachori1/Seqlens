import type { Feature } from '@/types/sequence';

export interface FeatureInterval { start: number; end: number }

/** Current document features use zero-based inclusive endpoints. */
export function featureIntervals(feature: Feature, length: number): FeatureInterval[] {
  if (length <= 0) return [];
  if (feature.segments?.length) return feature.segments.flatMap((segment) => featureIntervals({ ...feature, segments: undefined, start: segment.start, end: segment.end }, length));
  const start = Math.max(0, Math.min(length - 1, feature.start));
  const end = Math.max(0, Math.min(length - 1, feature.end));
  return start <= end ? [{ start, end }] : [{ start, end: length - 1 }, { start: 0, end }];
}

export function featureLength(feature: Feature, length: number): number {
  return featureIntervals(feature, length).reduce((sum, interval) => sum + interval.end - interval.start + 1, 0);
}

export function overlappingFeatures(features: Feature[], length: number, start: number, end: number): Array<{ feature: Feature; interval: FeatureInterval }> {
  const matches: Array<{ feature: Feature; interval: FeatureInterval }> = [];
  for (const feature of features) {
    for (const interval of featureIntervals(feature, length)) {
      if (interval.end >= start && interval.start <= end) matches.push({ feature, interval });
    }
  }
  return matches;
}
