
import { useMemo } from 'react';
import { useSequenceStore, useSelectionStore, useViewStore } from '@/stores';
import { gcContentPercent } from '@/lib/bio';
import { formatBP, formatPercent, formatPosition } from '@/lib/utils';
import styles from './StatusBar.module.css';

export default function StatusBar() {
  const { sequence, saveState } = useSequenceStore();
  const { selectionStart, selectionEnd, cursorPosition } = useSelectionStore();
  const { activeView } = useViewStore();

  const len = sequence ? sequence.sequence.length : 0;
  const gc = useMemo(() => sequence ? gcContentPercent(sequence.sequence) : 0, [sequence?.sequence]);

  const getPositionText = () => {
    if (!sequence) return '-';
    if (selectionStart !== null && selectionEnd !== null) {
      return `${formatPosition(selectionStart + 1)}–${formatPosition(selectionEnd + 1)} (${formatBP(selectionEnd - selectionStart + 1)})`;
    }
    return formatPosition(cursorPosition + 1);
  };


  return (
    <div className={styles.statusBar}>
      <div className={styles.item}>
        <span className={styles.label}>Pos</span>
        {getPositionText()}
      </div>
      <div className={styles.item}>
        <span className={styles.label}>GC</span>
        {sequence ? formatPercent(gc) : '-'}
      </div>
      <div className={styles.item}>
        <span className={styles.label}>Len</span>
        {sequence ? formatBP(len) : '-'}
      </div>
      <div className={styles.item}>
        <span className={styles.label}>Topology</span>
        {sequence ? sequence.topology : '-'}
      </div>
      
      <div className={`${styles.item} ${styles.right}`}>
        <span className={styles.label}>Save:</span>
        {saveState === 'saved' ? 'Saved locally' : saveState === 'saving' ? 'Saving…' : saveState === 'error' ? 'Save failed — export a backup' : '—'}
      </div>
      <div className={styles.item}>
        <span className={styles.label}>View:</span>
        {activeView}
      </div>
    </div>
  );
}
