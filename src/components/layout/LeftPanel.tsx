import { useState } from 'react';
import { useViewStore, useSequenceStore } from '@/stores';
import { ChevronRight } from 'lucide-react';
import { formatBP, formatPercent } from '@/lib/utils';
import { gcContentPercent } from '@/lib/bio';
import { AnnotationPanel } from '@/components/annotations';
import { EnzymePanel } from '@/components/enzymes';
import styles from './LeftPanel.module.css';

export default function LeftPanel() {
  const { leftPanelWidth, leftPanelCollapsed } = useViewStore();
  const { sequence } = useSequenceStore();

  const [sections, setSections] = useState({
    info: true,
    features: true,
    enzymes: true,
    primers: true
  });

  const toggleSection = (key: keyof typeof sections) => {
    setSections(s => ({ ...s, [key]: !s[key] }));
  };

  if (leftPanelCollapsed) {
    return <div className={`${styles.leftPanel} ${styles.collapsed}`} style={{ width: 0 }} />;
  }

  const gc = sequence ? gcContentPercent(sequence.sequence) : 0;
  const at = sequence ? 100 - gc : 0;

  return (
    <div className={styles.leftPanel} style={{ width: leftPanelWidth, minWidth: 200, maxWidth: 400 }}>
      {/* INFO */}
      <div className={styles.sectionHeader} onClick={() => toggleSection('info')}>
        <ChevronRight className={sections.info ? styles.chevronOpen : ''} size={14} />
        <span>Sequence Info</span>
      </div>
      {sections.info && (
        <div className={styles.sectionContent}>
          {sequence ? (
            <>
              <div className={styles.statRow}>
                <span className={styles.statLabel}>Name</span>
                <span className={styles.statValue}>{sequence.name}</span>
              </div>
              <div className={styles.statRow}>
                <span className={styles.statLabel}>Size</span>
                <span className={styles.statValue}>{formatBP(sequence.sequence.length)}</span>
              </div>
              <div className={styles.statRow}>
                <span className={styles.statLabel}>Topology</span>
                <span className={styles.statValue}>{sequence.topology}</span>
              </div>
              <div className={styles.statRow}>
                <span className={styles.statLabel}>GC%</span>
                <span className={styles.statValue}>{formatPercent(gc)}</span>
              </div>
              <div className={styles.statRow}>
                <span className={styles.statLabel}>AT%</span>
                <span className={styles.statValue}>{formatPercent(at)}</span>
              </div>
              <div className={styles.statRow}>
                <span className={styles.statLabel}>Features</span>
                <span className={styles.statValue}>{sequence.features.length}</span>
              </div>
            </>
          ) : (
            <div className={styles.placeholder}>No sequence loaded</div>
          )}
        </div>
      )}

      {/* FEATURES */}
      <div className={styles.sectionHeader} onClick={() => toggleSection('features')}>
        <ChevronRight className={sections.features ? styles.chevronOpen : ''} size={14} />
        <span>Features</span>
      </div>
      {sections.features && (
        <div className={styles.sectionContent}>
          <AnnotationPanel />
        </div>
      )}

      {/* ENZYMES */}
      <div className={styles.sectionHeader} onClick={() => toggleSection('enzymes')}>
        <ChevronRight className={sections.enzymes ? styles.chevronOpen : ''} size={14} />
        <span>Restriction Enzymes</span>
      </div>
      {sections.enzymes && (
        <div className={styles.sectionContent}>
          <EnzymePanel />
        </div>
      )}

      {/* PRIMERS */}
      <div className={styles.sectionHeader} onClick={() => toggleSection('primers')}>
        <ChevronRight className={sections.primers ? styles.chevronOpen : ''} size={14} />
        <span>Primers</span>
      </div>
      {sections.primers && (
        <div className={styles.sectionContent}>
          <div className={styles.placeholder}>Primer list coming soon</div>
        </div>
      )}
    </div>
  );
}
