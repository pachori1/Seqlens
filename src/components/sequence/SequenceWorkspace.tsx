import { useEffect, useMemo, useRef, useState } from 'react';
import { FixedSizeList, type ListOnScrollProps } from 'react-window';
import { ChevronLeft, ChevronRight, Crosshair, Plus, Search } from 'lucide-react';
import { useSelectionStore, useSequenceStore, useViewStore } from '@/stores';
import type { Feature } from '@/types/sequence';
import { overlappingFeatures } from '@/lib/bio/featureIntervals';
import { complement } from '@/lib/bio';
import { translateCodon } from '@/lib/bio/translation';
import AnnotationEditor from '@/components/annotations/AnnotationEditor';
import styles from './SequenceWorkspace.module.css';

const AA_NAMES: Record<string, string> = { A:'Ala', R:'Arg', N:'Asn', D:'Asp', C:'Cys', Q:'Gln', E:'Glu', G:'Gly', H:'His', I:'Ile', L:'Leu', K:'Lys', M:'Met', F:'Phe', P:'Pro', S:'Ser', T:'Thr', W:'Trp', Y:'Tyr', V:'Val', '*':'Stop', '?':'???' };
const baseClass: Record<string, string> = {
  A: styles.baseA, T: styles.baseT, G: styles.baseG, C: styles.baseC,
};

export default function SequenceWorkspace() {
  const sequence = useSequenceStore((state) => state.sequence);
  const { basesPerLine, setBasesPerLine, showComplement, setShowComplement, showTranslation, setShowTranslation, showFeatures, setShowFeatures } = useViewStore();
  const { selectionStart, selectionEnd, selectedFeatureId, revealPosition, revealVersion, setSelection, setCursor, setSelectedFeature, revealRange } = useSelectionStore();
  const [editorOpen, setEditorOpen] = useState(false);
  const [goTo, setGoTo] = useState('');
  const [find, setFind] = useState('');
  const [findPosition, setFindPosition] = useState(-1);
  const [message, setMessage] = useState('');
  const [height, setHeight] = useState(500);
  const [firstRow, setFirstRow] = useState(0);
  const [dragStart, setDragStart] = useState<number | null>(null);
  const paneRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<FixedSizeList>(null);
  const seq = sequence?.sequence ?? '';
  const length = seq.length;
  const rowCount = Math.ceil(length / basesPerLine);
  const rowHeight = showTranslation ? 172 : 150;

  useEffect(() => {
    if (!paneRef.current) return;
    const observer = new ResizeObserver(([entry]) => setHeight(entry.contentRect.height));
    observer.observe(paneRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (revealPosition !== null && listRef.current) {
      const row = Math.floor(Math.max(0, Math.min(length - 1, revealPosition)) / basesPerLine);
      listRef.current.scrollToItem(row, 'center');
    }
  }, [revealPosition, revealVersion, basesPerLine, length]);

  useEffect(() => {
    const stop = () => setDragStart(null);
    window.addEventListener('pointerup', stop);
    return () => window.removeEventListener('pointerup', stop);
  }, []);

  const sortedIntervals = useMemo(() => {
    if (!sequence) return [];
    return overlappingFeatures(sequence.features, length, 0, length - 1).sort((a, b) => a.interval.start - b.interval.start);
  }, [sequence, length]);

  const jumpTo = () => {
    const coordinate = Number(goTo.replace(/,/g, ''));
    if (!Number.isInteger(coordinate) || coordinate < 1 || coordinate > length) {
      setMessage(`Enter a position from 1 to ${length.toLocaleString()}.`);
      return;
    }
    setMessage('');
    revealRange(coordinate - 1, coordinate - 1);
  };

  const findMatch = (next: boolean) => {
    const query = find.replace(/\s/g, '').toUpperCase();
    if (!/^[ACGTRYKMSWBDHVN]+$/.test(query)) {
      setMessage('Enter a DNA sequence to find.');
      return;
    }
    const from = next ? Math.max(0, findPosition + 1) : 0;
    let match = seq.indexOf(query, from);
    if (match < 0 && from > 0) match = seq.indexOf(query);
    if (match < 0) { setMessage('No matching sequence found.'); return; }
    setMessage('');
    setFindPosition(match);
    revealRange(match, match + query.length - 1);
  };

  const selectBase = (pos: number, shift: boolean) => {
    if (shift && selectionStart !== null) setSelection(selectionStart, pos);
    else { setCursor(pos); setSelection(pos, pos); setSelectedFeature(null); }
    setDragStart(shift && selectionStart !== null ? selectionStart : pos);
  };

  const visibleRange = `${(firstRow * basesPerLine + 1).toLocaleString()}–${Math.min(length, (firstRow + Math.ceil(height / rowHeight)) * basesPerLine).toLocaleString()}`;

  return (
    <div className={styles.workspace}>
      <div className={styles.toolbar}>
        <strong>Sequence</strong>
        <span className={styles.meta}>{length.toLocaleString()} bp</span>
        <label>Go to <input aria-label="Go to base position" value={goTo} onChange={(e) => setGoTo(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && jumpTo()} placeholder="Base #" /></label>
        <button onClick={jumpTo} title="Go to position"><Crosshair size={15} /></button>
        <label className={styles.find}><Search size={14} /><input aria-label="Find DNA sequence" value={find} onChange={(e) => { setFind(e.target.value); setFindPosition(-1); }} onKeyDown={(e) => e.key === 'Enter' && findMatch(findPosition >= 0)} placeholder="Find bases" /></label>
        <button onClick={() => findMatch(false)} title="Find first match"><ChevronLeft size={15} /></button>
        <button onClick={() => findMatch(true)} title="Find next match"><ChevronRight size={15} /></button>
        <label>Bases/row <select aria-label="Bases per row" value={basesPerLine} onChange={(e) => setBasesPerLine(Number(e.target.value) as 30 | 60 | 80 | 100)}><option>30</option><option>60</option><option>80</option><option>100</option></select></label>
        <label><input type="checkbox" checked={showComplement} onChange={(e) => setShowComplement(e.target.checked)} /> Complement</label>
        <label><input type="checkbox" checked={showTranslation} onChange={(e) => setShowTranslation(e.target.checked)} /> AA (+1 frame)</label>
        <label><input type="checkbox" checked={showFeatures} onChange={(e) => setShowFeatures(e.target.checked)} /> Features</label>
        <button className={styles.addButton} onClick={() => setEditorOpen(true)}><Plus size={15} /> Add feature</button>
      </div>
      {message && <div className={styles.message} role="status">{message}</div>}
      <div className={styles.rulerInfo}><span>5′ → 3′</span><span>Visible: {length ? visibleRange : '—'}</span><span>Selected: {selectionStart !== null && selectionEnd !== null ? `${(selectionStart + 1).toLocaleString()}–${(selectionEnd + 1).toLocaleString()} (${(selectionEnd - selectionStart + 1).toLocaleString()} bp)` : '—'}</span></div>
      <div className={styles.listPane} ref={paneRef}>
        {!sequence || !length ? <div className={styles.empty}>Open or paste a DNA sequence to view it here.</div> : height > 0 && (
          <FixedSizeList ref={listRef} height={height} width="100%" itemCount={rowCount} itemSize={rowHeight} overscanCount={5} onScroll={({ scrollOffset }: ListOnScrollProps) => setFirstRow(Math.floor(scrollOffset / rowHeight))}>
            {({ index, style }) => {
              const start = index * basesPerLine;
              const end = Math.min(length, start + basesPerLine);
              const bases = seq.slice(start, end);
              const rowFeatures = sortedIntervals.filter((item) => item.interval.end >= start && item.interval.start < end);
              const visibleFeatures = rowFeatures.slice(0, 3);
              const hidden = rowFeatures.length - visibleFeatures.length;
              return <div style={style} className={styles.row}>
                <div className={styles.coordinateLabels}>{(() => { const labels = []; for (let n = Math.ceil((start + 1) / 10) * 10; n <= end; n += 10) labels.push(<span key={n} style={{ left: `calc(4.2rem + ${n - start - 1}ch)` }}>{n.toLocaleString()}</span>); return labels; })()}</div>
                <div className={styles.ruler}><span className={styles.startNum}>{(start + 1).toLocaleString()}</span><div className={styles.rulerBases}>{Array.from({ length: bases.length }, (_, i) => <span key={i}>{(start + i + 1) % 10 === 0 ? '│' : '·'}</span>)}</div><span className={styles.endNum}>{end.toLocaleString()}</span></div>
                <div className={styles.baseRow}><span className={styles.strandLabel}>5′</span><div className={styles.bases}>{Array.from(bases, (base, i) => { const pos = start + i; const inFeature = rowFeatures.some(({interval}) => pos >= interval.start && pos <= interval.end); const inSelectedFeature = selectedFeatureId !== null && rowFeatures.some(({feature, interval}) => feature.id === selectedFeatureId && pos >= interval.start && pos <= interval.end); return <span key={pos} className={`${styles.base} ${baseClass[base.toUpperCase()] ?? ''} ${inFeature ? styles.annotated : ''} ${inSelectedFeature ? styles.selectedFeatureBase : ''} ${selectionStart !== null && selectionEnd !== null && pos >= selectionStart && pos <= selectionEnd ? styles.selected : ''}`} onPointerDown={(e) => { e.preventDefault(); selectBase(pos, e.shiftKey); }} onPointerEnter={() => { if (dragStart !== null) setSelection(dragStart, pos); }} title={`Base ${(pos + 1).toLocaleString()}: ${base}`}>{base}</span>; })}</div><span>3′</span></div>
                {showComplement && <div className={styles.baseRow}><span className={styles.strandLabel}>3′</span><div className={styles.bases}>{complement(bases).split('').map((base, i) => <span key={i} className={`${styles.base} ${styles.complement}`}>{base}</span>)}</div><span>5′</span></div>}
                {showTranslation && <div className={styles.aaRow}><span className={styles.strandLabel}>AA</span><div className={styles.bases}>{(() => { const chunks = []; for (let pos = start; pos < end;) { const width = pos % 3 === 0 ? Math.min(3, end - pos) : 1; chunks.push(<span key={pos} className={styles.aminoAcid} style={{ width: `${width}ch` }} title={pos % 3 === 0 ? `${seq.slice(pos, pos + 3)} → ${AA_NAMES[translateCodon(seq.slice(pos, pos + 3))] ?? '???'}` : undefined}>{pos % 3 === 0 && pos + 2 < length ? translateCodon(seq.slice(pos, pos + 3)) : ''}</span>); pos += width; } return chunks; })()}</div></div>}
                {showFeatures && <div className={styles.featureLanes}>{visibleFeatures.map(({ feature, interval }: { feature: Feature; interval: { start: number; end: number } }, lane) => { const s = Math.max(start, interval.start); const e = Math.min(end - 1, interval.end); return <button key={`${feature.id}-${lane}`} className={`${styles.feature} ${selectedFeatureId === feature.id ? styles.featureSelected : ''}`} style={{ left: `calc(4.2rem + ${s - start}ch)`, width: `${e - s + 1}ch`, top: `${lane * 17}px`, backgroundColor: feature.color }} title={`${feature.name}: ${(interval.start + 1).toLocaleString()}–${(interval.end + 1).toLocaleString()}`} onClick={() => revealRange(interval.start, interval.end, feature.id)}>{feature.strand === '-' ? '← ' : ''}{feature.name}{feature.strand === '+' ? ' →' : ''}</button>; })}{hidden > 0 && <span className={styles.more}>+{hidden} overlapping</span>}</div>}
              </div>;
            }}
          </FixedSizeList>
        )}
      </div>
      <AnnotationEditor open={editorOpen} onClose={() => setEditorOpen(false)} initialRange={selectionStart !== null && selectionEnd !== null ? { start: selectionStart, end: selectionEnd } : null} />
    </div>
  );
}
