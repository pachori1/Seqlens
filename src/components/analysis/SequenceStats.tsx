import { useMemo } from 'react';
import {
  Dna,
  Circle,
  AlignLeft,
  Scale,
  PieChart,
  BookmarkCheck,
  Scissors,
  BarChart3,
  FileCode,
} from 'lucide-react';
import { useSequenceStore } from '@/stores';
import { useRestrictionAnalysis } from '@/hooks/useRestrictionAnalysis';
import { useGCContent } from '@/hooks/useGCContent';
import {
  molecularWeightDsDNA,
  molecularWeightSsDNA,
  formatMolecularWeight,
} from '@/lib/bio';
import { formatBP, formatPercent } from '@/lib/utils';
import styles from './SequenceStats.module.css';

/**
 * Comprehensive dashboard stats component for the active DNA sequence.
 * Displays topology, length, molecular weight, GC/AT content meter, base composition,
 * annotation counts, and unique restriction cutter statistics.
 */
export function SequenceStats() {
  const sequence = useSequenceStore((state) => state.sequence);
  const { singleCutterNames, totalCutCount } = useRestrictionAnalysis();
  const { baseStats, gcPercent, atPercent } = useGCContent();

  const seqLen = sequence?.sequence.length ?? 0;

  const mwDsDNA = useMemo(() => {
    if (!seqLen) return 0;
    return molecularWeightDsDNA(seqLen);
  }, [seqLen]);

  const mwSsDNA = useMemo(() => {
    if (!sequence?.sequence) return 0;
    return molecularWeightSsDNA(sequence.sequence);
  }, [sequence?.sequence]);

  const totalBases = useMemo(() => {
    return baseStats.A + baseStats.T + baseStats.G + baseStats.C + baseStats.N + baseStats.other;
  }, [baseStats]);

  const calcPercent = (count: number) => {
    if (totalBases === 0) return '0.0%';
    return formatPercent((count / totalBases) * 100, 1);
  };

  if (!sequence) {
    return (
      <div className={styles.container}>
        <div className={styles.emptyState}>
          <Dna size={36} className={styles.emptyStateIcon} />
          <p className={styles.emptyStateText}>No sequence loaded</p>
          <p className={styles.emptyStateSubtext}>
            Open, import, or paste a DNA sequence to inspect sequence statistics.
          </p>
        </div>
      </div>
    );
  }

  const annotationCount = sequence.features?.length || 0;
  const ambiguousCount = baseStats.N + baseStats.other;

  return (
    <div className={styles.container}>
      {/* Top Header Row */}
      <div className={styles.header}>
        <div className={styles.titleGroup}>
          <div className={styles.iconWrapper}>
            <Dna size={16} />
          </div>
          <span className={styles.sequenceName} title={sequence.name}>
            {sequence.name || 'Untitled Sequence'}
          </span>
        </div>

        <div className={styles.badgesGroup}>
          <span className={`${styles.badge} ${styles.badgeLen}`}>
            {formatBP(seqLen)}
          </span>
          <span className={`${styles.badge} ${styles.badgeTopology}`}>
            {sequence.topology === 'circular' ? <Circle size={10} /> : <AlignLeft size={10} />}
            {sequence.topology}
          </span>
          <span className={`${styles.badge} ${styles.badgeSource}`}>
            <FileCode size={10} />
            {sequence.source || 'paste'}
          </span>
        </div>
      </div>

      {/* Grid of Stats Cards */}
      <div className={styles.statsGrid}>
        {/* Card 1: Molecular Weight */}
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <span className={styles.cardHeaderTitle}>
              <Scale size={14} className={styles.cardHeaderIcon} />
              Molecular Weight
            </span>
          </div>

          <div className={styles.mwValues}>
            <div className={styles.mwItem}>
              <span className={styles.mwType}>dsDNA</span>
              <span className={styles.mwValue}>{formatMolecularWeight(mwDsDNA)}</span>
              <span className={styles.mwSubValue}>
                {Math.round(mwDsDNA).toLocaleString('en-US')} Da
              </span>
            </div>

            <div className={styles.mwItem}>
              <span className={styles.mwType}>ssDNA</span>
              <span className={styles.mwValue}>{formatMolecularWeight(mwSsDNA)}</span>
              <span className={styles.mwSubValue}>
                {Math.round(mwSsDNA).toLocaleString('en-US')} Da
              </span>
            </div>
          </div>
        </div>

        {/* Card 2: GC & AT Content Meter */}
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <span className={styles.cardHeaderTitle}>
              <PieChart size={14} className={styles.cardHeaderIcon} />
              GC / AT Ratio
            </span>
          </div>

          <div className={styles.gcMeterContainer}>
            <div className={styles.gcStatsRow}>
              <div className={styles.gcStatItem}>
                <span className={styles.gcStatLabel}>GC Content</span>
                <span className={`${styles.gcStatPercent} ${styles.gcText}`}>
                  {formatPercent(gcPercent, 1)}
                </span>
              </div>
              <div className={styles.gcStatItem} style={{ textAlign: 'right' }}>
                <span className={styles.gcStatLabel}>AT Content</span>
                <span className={`${styles.gcStatPercent} ${styles.atText}`}>
                  {formatPercent(atPercent, 1)}
                </span>
              </div>
            </div>

            <div className={styles.barTrack} title={`GC: ${formatPercent(gcPercent)} | AT: ${formatPercent(atPercent)}`}>
              <div
                className={styles.barGC}
                style={{ width: `${Math.min(100, Math.max(0, gcPercent))}%` }}
              />
              <div
                className={styles.barAT}
                style={{ width: `${Math.min(100, Math.max(0, atPercent))}%` }}
              />
            </div>
          </div>
        </div>

        {/* Card 3: Base Counts Breakdown */}
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <span className={styles.cardHeaderTitle}>
              <BarChart3 size={14} className={styles.cardHeaderIcon} />
              Base Composition
            </span>
          </div>

          <div className={styles.baseGrid}>
            <div className={`${styles.baseCard} ${styles.baseA}`}>
              <span className={`${styles.baseLetter} ${styles.letterA}`}>A</span>
              <span className={styles.baseCount}>{baseStats.A.toLocaleString('en-US')}</span>
              <span className={styles.basePercent}>{calcPercent(baseStats.A)}</span>
            </div>

            <div className={`${styles.baseCard} ${styles.baseT}`}>
              <span className={`${styles.baseLetter} ${styles.letterT}`}>T</span>
              <span className={styles.baseCount}>{baseStats.T.toLocaleString('en-US')}</span>
              <span className={styles.basePercent}>{calcPercent(baseStats.T)}</span>
            </div>

            <div className={`${styles.baseCard} ${styles.baseG}`}>
              <span className={`${styles.baseLetter} ${styles.letterG}`}>G</span>
              <span className={styles.baseCount}>{baseStats.G.toLocaleString('en-US')}</span>
              <span className={styles.basePercent}>{calcPercent(baseStats.G)}</span>
            </div>

            <div className={`${styles.baseCard} ${styles.baseC}`}>
              <span className={`${styles.baseLetter} ${styles.letterC}`}>C</span>
              <span className={styles.baseCount}>{baseStats.C.toLocaleString('en-US')}</span>
              <span className={styles.basePercent}>{calcPercent(baseStats.C)}</span>
            </div>
          </div>

          {ambiguousCount > 0 && (
            <div className={styles.ambiguousRow}>
              <span>Ambiguous / N</span>
              <span>
                {ambiguousCount.toLocaleString('en-US')} ({calcPercent(ambiguousCount)})
              </span>
            </div>
          )}
        </div>

        {/* Card 4: Annotations & Cutters */}
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <span className={styles.cardHeaderTitle}>
              <BookmarkCheck size={14} className={styles.cardHeaderIcon} />
              Annotations & Enzymes
            </span>
          </div>

          <div className={styles.featuresRow}>
            <div className={styles.featureStatItem}>
              <div className={styles.featureStatIcon}>
                <BookmarkCheck size={16} />
              </div>
              <div className={styles.featureStatInfo}>
                <span className={styles.featureStatNum}>{annotationCount}</span>
                <span className={styles.featureStatLabel}>Annotations</span>
              </div>
            </div>

            <div className={styles.featureStatItem}>
              <div className={styles.featureStatIcon}>
                <Scissors size={16} />
              </div>
              <div className={styles.featureStatInfo}>
                <span className={styles.featureStatNum}>
                  {singleCutterNames.length}
                  <span style={{ fontSize: '11px', color: 'var(--text3)', fontWeight: 'normal', marginLeft: '4px' }}>
                    ({totalCutCount} cuts)
                  </span>
                </span>
                <span className={styles.featureStatLabel}>1-Cutters</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SequenceStats;
