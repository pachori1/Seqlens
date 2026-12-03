import type { Feature } from '@/types/sequence';
import type { FeatureInterval } from './featureIntervals';

export interface LaidOutFeature {
  feature: Feature;
  interval: FeatureInterval;
  lane: number;
}

/** Assign visible feature segments to non-overlapping screen-space lanes. */
export function layoutLinearFeatures(
  items: Array<{ feature: Feature; interval: FeatureInterval }>,
  viewportStart: number,
  viewportSpan: number,
  plotWidth: number,
  maxLanes = 7,
): { placed: LaidOutFeature[]; overflow: number } {
  const ends = Array<number>(maxLanes).fill(-Infinity);
  const placed: LaidOutFeature[] = [];
  let overflow = 0;
  for (const item of [...items].sort((a, b) => a.interval.start - b.interval.start || b.interval.end - a.interval.end)) {
    const left = Math.max(0, ((item.interval.start - viewportStart) / viewportSpan) * plotWidth);
    const right = Math.min(plotWidth, ((item.interval.end + 1 - viewportStart) / viewportSpan) * plotWidth);
    const lane = ends.findIndex((end) => left >= end + 4);
    if (lane < 0) { overflow++; continue; }
    ends[lane] = Math.max(right, left + 3);
    placed.push({ ...item, lane });
  }
  return { placed, overflow };
}

export function featureDensity(
  items: Array<{ interval: FeatureInterval }>,
  start: number,
  span: number,
  bins = 100,
): number[] {
  const counts = Array<number>(bins).fill(0);
  for (const { interval } of items) {
    const first = Math.max(0, Math.floor(((interval.start - start) / span) * bins));
    const last = Math.min(bins - 1, Math.floor(((interval.end - start) / span) * bins));
    for (let i = first; i <= last; i++) counts[i]++;
  }
  return counts;
}
