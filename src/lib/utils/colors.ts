import { FeatureType } from '@/types/sequence';

export function baseColor(base: string): string {
  switch (base.toUpperCase()) {
    case 'A': return 'var(--base-A)';
    case 'T': return 'var(--base-T)';
    case 'G': return 'var(--base-G)';
    case 'C': return 'var(--base-C)';
    case 'U': return 'var(--base-U)';
    default: return 'var(--text3)';
  }
}

export function baseColorHex(base: string): string {
  switch (base.toUpperCase()) {
    case 'A': return '#D32F2F'; // Crimson Red
    case 'T': return '#1976D2'; // Royal Blue
    case 'G': return '#E65100'; // Amber Orange
    case 'C': return '#2E7D32'; // Forest Green
    case 'U': return '#C2185B'; // Rose
    default: return '#8C959F';
  }
}

export function featureColor(type: FeatureType): string {
  const colors: Record<FeatureType, string> = {
    CDS: '#43A047',
    gene: '#91B859',
    repeat_region: '#9E9E9E',
    variation: '#C3558A',
    tRNA: '#9C6ADE',
    rRNA: '#9C6ADE',
    promoter: '#1E88E5',
    terminator: '#E53935',
    rep_origin: '#8E24AA',
    resistance: '#FB8C00',
    RBS: '#00ACC1',
    primer_bind: '#FBC02D',
    tag: '#26A69A',
    restriction_site: '#24292F',
    misc_feature: '#78909C',
    custom: '#78909C',
  };
  return colors[type] ?? '#78909C';
}

export function featureColorVar(type: FeatureType): string {
  const vars: Record<FeatureType, string> = {
    CDS: 'var(--feature-cds)',
    gene: 'var(--feature-cds)',
    repeat_region: 'var(--feature-custom)',
    variation: 'var(--feature-custom)',
    tRNA: 'var(--feature-custom)',
    rRNA: 'var(--feature-custom)',
    promoter: 'var(--feature-promoter)',
    terminator: 'var(--feature-terminator)',
    rep_origin: 'var(--feature-rep-origin)',
    resistance: 'var(--feature-resistance)',
    RBS: 'var(--feature-rbs)',
    primer_bind: 'var(--feature-primer)',
    tag: 'var(--feature-tag)',
    restriction_site: 'var(--text)',
    misc_feature: 'var(--feature-custom)',
    custom: 'var(--feature-custom)',
  };
  return vars[type] ?? 'var(--feature-custom)';
}
