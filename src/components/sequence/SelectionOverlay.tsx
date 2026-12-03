import { useEffect, useRef } from 'react';
import { useSelectionStore, useSequenceStore } from '@/stores';
import styles from './SelectionOverlay.module.css';

interface SelectionOverlayProps {
  anchorX: number;
  anchorY: number;
  onClose: () => void;
}

export default function SelectionOverlay({ anchorX, anchorY, onClose }: SelectionOverlayProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const { sequence } = useSequenceStore();
  const { selectionStart, selectionEnd } = useSelectionStore();

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (overlayRef.current && !overlayRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  const getSelectedSequence = () => {
    if (!sequence || selectionStart === null || selectionEnd === null) return '';
    const start = Math.min(selectionStart, selectionEnd);
    const end = Math.max(selectionStart, selectionEnd);
    return sequence.sequence.slice(start, end + 1);
  };

  const handleCopy = () => {
    const seq = getSelectedSequence();
    if (seq) {
      navigator.clipboard.writeText(seq);
    }
    onClose();
  };

  const handleBlast = () => {
    const seq = getSelectedSequence();
    if (seq) {
      const url = `https://blast.ncbi.nlm.nih.gov/Blast.cgi?PROGRAM=blastn&PAGE_TYPE=BlastSearch&QUERY=${seq}`;
      window.open(url, '_blank');
    }
    onClose();
  };

  return (
    <div 
      className={styles.overlay} 
      style={{ left: anchorX, top: anchorY }}
      ref={overlayRef}
    >
      <button className={styles.item} onClick={handleCopy}>Copy selection</button>
      <button className={styles.item} onClick={onClose}>Delete bases</button>
      <button className={styles.item} onClick={onClose}>Replace with...</button>
      <button className={styles.item} onClick={onClose}>Add annotation here</button>
      <div className={styles.separator} />
      <button className={styles.item} onClick={handleBlast}>BLAST this region</button>
    </div>
  );
}
