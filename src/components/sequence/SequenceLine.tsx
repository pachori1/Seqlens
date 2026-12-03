import { Feature } from '@/types/sequence';
import BaseChar from './BaseChar';
import styles from './SequenceLine.module.css';

interface SequenceLineProps {
  lineIndex?: number;
  bases: string;
  complement: string;
  startPosition: number;
  showComplement: boolean;
  showPositionNumber: boolean;
  positionInterval: number;
  selectionStart: number | null;
  selectionEnd: number | null;
  cursorPosition: number | null;
  onBaseClick: (pos: number) => void;
  onBaseMouseEnter: (pos: number) => void;
  features: Feature[];
}

export default function SequenceLine({
  lineIndex: _lineIndex,
  bases,
  complement,
  startPosition,
  showComplement,
  showPositionNumber,
  positionInterval,
  selectionStart,
  selectionEnd,
  cursorPosition,
  onBaseClick,
  onBaseMouseEnter,
  features,
}: SequenceLineProps) {
  const isSelected = (pos: number) => {
    if (selectionStart === null || selectionEnd === null) return false;
    const start = Math.min(selectionStart, selectionEnd);
    const end = Math.max(selectionStart, selectionEnd);
    return pos >= start && pos <= end;
  };

  return (
    <div className={styles.line}>
      <div className={styles.lineRow}>
        <span className={styles.posNum}>
          {showPositionNumber && (startPosition % positionInterval === 0 || startPosition === 0) ? startPosition + 1 : ''}
        </span>
        <div className={styles.strand}>
          {bases.split('').map((base, i) => {
            const pos = startPosition + i;
            return (
              <BaseChar
                key={pos}
                base={base}
                position={pos}
                isSelected={isSelected(pos)}
                isHighlighted={false}
                isCursor={cursorPosition === pos}
                onClick={onBaseClick}
                onMouseEnter={onBaseMouseEnter}
              />
            );
          })}
        </div>
      </div>

      {showComplement && (
        <>
          <div className={styles.separatorRow}>
            {'|'.repeat(bases.length).split('').map((_, i) => (
              <span key={i} className={styles.sep}>|</span>
            ))}
          </div>
          <div className={styles.lineRow}>
            <span className={styles.posNum}></span>
            <div className={styles.strand}>
              {complement.split('').map((base, i) => (
                <span key={i} className={[styles.base, styles.complementBase].join(' ')}>
                  {base.toUpperCase()}
                </span>
              ))}
            </div>
          </div>
        </>
      )}

      <div className={styles.featureTrack}>
        {features.map((f, i) => {
          const overlapStart = Math.max(f.start, startPosition);
          const overlapEnd = Math.min(f.end, startPosition + bases.length - 1);
          if (overlapStart > overlapEnd) return null;
          
          const leftOffset = overlapStart - startPosition;
          const width = overlapEnd - overlapStart + 1;
          
          return (
            <div
              key={f.id || i}
              className={styles.featureBar}
              style={{
                left: `${leftOffset}ch`,
                width: `${width}ch`,
                backgroundColor: f.color || 'var(--purple)'
              }}
              title={f.name}
            />
          );
        })}
      </div>
    </div>
  );
}
