import { useRef, useEffect, useState, useMemo } from 'react';
import { FixedSizeList } from 'react-window';
import { useSequenceStore, useViewStore, useSelectionStore } from '@/stores';
import { complement } from '@/lib/bio';
import SequenceLine from './SequenceLine';
import SequenceInput from './SequenceInput';
import styles from './SequenceViewer.module.css';
import { Button } from '@/components/common';

export default function SequenceViewer() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const [isInputOpen, setIsInputOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const { sequence } = useSequenceStore();
  const { showComplement, basesPerLine, showPositionNumbers, positionInterval } = useViewStore();
  const { 
    selectionStart, 
    selectionEnd, 
    cursorPosition, 
    setSelection,
    setCursor, 
    clearSelection 
  } = useSelectionStore();

  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver(entries => {
      for (let entry of entries) {
        setDimensions({
          width: entry.contentRect.width,
          height: entry.contentRect.height
        });
      }
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  const lines = useMemo(() => {
    if (!sequence) return [];
    const result = [];
    const seqStr = sequence.sequence;
    for (let i = 0; i < seqStr.length; i += basesPerLine) {
      const bases = seqStr.slice(i, i + basesPerLine);
      result.push({
        bases,
        complement: showComplement ? complement(bases) : '',
        startPosition: i,
      });
    }
    return result;
  }, [sequence, basesPerLine, showComplement]);

  if (!sequence) {
    return (
      <div className={styles.container}>
        <div className={styles.emptyState}>
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--text3)' }}>
            <path d="M12 2v20"></path>
            <path d="M4 14.5c2-1.5 6-1.5 8 0s6 1.5 8 0"></path>
            <path d="M4 9.5c2 1.5 6 1.5 8 0s6-1.5 8 0"></path>
          </svg>
          <p>No sequence loaded</p>
          <p>Open a file, paste a sequence, or load a template to get started</p>
          <Button onClick={() => setIsInputOpen(true)}>Open Sequence</Button>
        </div>
        <SequenceInput open={isInputOpen} onClose={() => setIsInputOpen(false)} />
      </div>
    );
  }

  const handleBaseClick = (pos: number) => {
    setCursor(pos);
    clearSelection();
  };

  const handleBaseMouseEnter = (pos: number) => {
    if (isDragging && selectionStart !== null) {
      setSelection(selectionStart, pos);
    }
  };

  const handleMouseDown = () => setIsDragging(true);
  const handleMouseUp = () => setIsDragging(false);
  const handleMouseLeave = () => setIsDragging(false);

  const itemSize = showComplement ? 52 : 28;

  return (
    <div 
      className={styles.container} 
      ref={containerRef}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseLeave}
    >
      {dimensions.width > 0 && dimensions.height > 0 && (
        <FixedSizeList
          className={styles.listOuter}
          height={dimensions.height}
          width={dimensions.width}
          itemCount={lines.length}
          itemSize={itemSize}
        >
          {({ index, style }) => {
            const line = lines[index];
            const lineFeatures = (sequence.features || []).filter(f => f.end >= line.startPosition && f.start < line.startPosition + line.bases.length);
            return (
              <div style={style}>
                <SequenceLine
                  lineIndex={index}
                  bases={line.bases}
                  complement={line.complement}
                  startPosition={line.startPosition}
                  showComplement={showComplement}
                  showPositionNumber={showPositionNumbers}
                  positionInterval={positionInterval}
                  selectionStart={selectionStart}
                  selectionEnd={selectionEnd}
                  cursorPosition={cursorPosition}
                  onBaseClick={handleBaseClick}
                  onBaseMouseEnter={handleBaseMouseEnter}
                  features={lineFeatures}
                />
              </div>
            );
          }}
        </FixedSizeList>
      )}
      <SequenceInput open={isInputOpen} onClose={() => setIsInputOpen(false)} />
    </div>
  );
}
