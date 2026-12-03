import {
  Dna,
  Flag,
  Octagon,
  Cpu,
  RotateCw,
  ShieldCheck,
  Tag,
  CornerDownRight,
  Scissors,
  Box,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';
import type { FeatureType } from '@/types/sequence';
import { featureColor } from '@/lib/utils';
import styles from './FeatureTypeIcon.module.css';

const TYPE_ICONS: Record<FeatureType, LucideIcon> = {
  CDS: Dna,
  gene: Dna,
  repeat_region: Box,
  variation: Sparkles,
  tRNA: Dna,
  rRNA: Dna,
  promoter: Flag,
  terminator: Octagon,
  RBS: Cpu,
  rep_origin: RotateCw,
  resistance: ShieldCheck,
  tag: Tag,
  primer_bind: CornerDownRight,
  restriction_site: Scissors,
  misc_feature: Box,
  custom: Sparkles,
};

export interface FeatureTypeIconProps {
  type: FeatureType;
  color?: string;
  size?: number;
  badge?: boolean;
  className?: string;
}

/**
 * Renders an icon or styled indicator badge for a DNA FeatureType.
 */
export function FeatureTypeIcon({
  type,
  color,
  size = 14,
  badge = false,
  className = '',
}: FeatureTypeIconProps) {
  const Icon = TYPE_ICONS[type] || Box;
  const iconColor = color || featureColor(type);

  return (
    <span
      className={`${styles.iconContainer} ${badge ? styles.badge : ''} ${className}`}
      style={{ color: iconColor }}
      title={type}
    >
      <Icon size={size} />
    </span>
  );
}

export default FeatureTypeIcon;
