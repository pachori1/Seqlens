import { useEffect, useMemo, useRef, useState } from 'react';
import { Crosshair, Minus, Plus, Search } from 'lucide-react';
import { useEnzymeStore, useSelectionStore, useSequenceStore, useViewStore } from '@/stores';
import { overlappingFeatures } from '@/lib/bio/featureIntervals';
import { featureDensity, layoutLinearFeatures } from '@/lib/bio/linearLayout';
import AnnotationEditor from '@/components/annotations/AnnotationEditor';
import styles from './LinearMap.module.css';

const LEFT = 82;
const RIGHT = 36;
const MIN_SPAN = 40;

function tickStep(span: number): number {
  const raw = span / 8;
  const power = 10 ** Math.floor(Math.log10(Math.max(1, raw)));
  return [1, 2, 5, 10].map((n) => n * power).find((n) => n >= raw) ?? 10 * power;
}

export default function LinearMap() {
  const sequence = useSequenceStore((state) => state.sequence);
  const { showREsites, toggleREsites, showFeatures, setShowFeatures } = useViewStore();
  const { cutSitesByEnzyme } = useEnzymeStore();
  const { selectionStart, selectionEnd, selectedFeatureId, revealPosition, revealVersion, setSelection, setSelectedFeature, revealRange } = useSelectionStore();
  const length = sequence?.sequence.length ?? 0;
  const [width, setWidth] = useState(900);
  const [viewport, setViewport] = useState({ start: 0, span: 0 });
  const [dragStart, setDragStart] = useState<number | null>(null);
  const [goTo, setGoTo] = useState('');
  const [editorOpen, setEditorOpen] = useState(false);
  const [editFeatureId, setEditFeatureId] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.max(300, entry.contentRect.width)));
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => setViewport({ start: 0, span: length }), [sequence?.id, length]);
  useEffect(() => {
    if (revealPosition === null || length === 0) return;
    const selectedSpan = selectionStart !== null && selectionEnd !== null ? selectionEnd - selectionStart + 1 : 1;
    const span = Math.min(length, Math.max(200, selectedSpan * 3, Math.min(10000, length / 10)));
    setViewport({ start: Math.max(0, Math.min(length - span, revealPosition - span / 2)), span });
  }, [revealVersion]);

  const span = Math.max(1, viewport.span || length);
  const visibleStart = Math.max(0, Math.min(length - span, viewport.start));
  const visibleEnd = Math.min(length, visibleStart + span);
  const plotWidth = Math.max(1, width - LEFT - RIGHT);
  const x = (position: number) => LEFT + ((position - visibleStart) / span) * plotWidth;
  const positionAt = (clientX: number, rect: DOMRect) => Math.max(0, Math.min(length - 1, Math.floor(visibleStart + ((clientX - rect.left - LEFT) / plotWidth) * span)));
  const features = useMemo(() => sequence ? overlappingFeatures(sequence.features, length, visibleStart, visibleEnd - 1) : [], [sequence, length, visibleStart, visibleEnd]);
  const dense = features.length > 350;
  const displayCandidates = dense
    ? features.filter(({ feature }) => feature.id === selectedFeatureId)
    : features;
  const { placed: drawn, overflow } = useMemo(
    () => layoutLinearFeatures(displayCandidates, visibleStart, span, plotWidth),
    [displayCandidates, visibleStart, span, plotWidth],
  );
  const laneCount = Math.max(1, ...drawn.map((item) => item.lane + 1));
  const featureBandHeight = dense ? 188 : Math.max(104, Math.min(274, 42 + laneCount * 32));
  const enzymeY = 96 + featureBandHeight;
  const mapHeight = enzymeY + 60;
  const density = useMemo(() => dense ? featureDensity(features, visibleStart, span) : [], [dense, features, visibleStart, span]);
  const peakDensity = Math.max(1, ...density);
  const step = tickStep(span);
  const ticks: number[] = [];
  for (let n = Math.ceil(visibleStart / step) * step; n <= visibleEnd; n += step) ticks.push(n);
  const sites: Array<{ enzymeName: string; position: number; unique: boolean }> = [];
  if (showREsites) cutSitesByEnzyme.forEach((hits, enzymeName) => {
    for (const hit of hits) if (hit.position >= visibleStart && hit.position < visibleEnd && sites.length < 400) sites.push({ enzymeName, position: hit.position, unique: hits.length === 1 });
  });
  sites.sort((a, b) => a.position - b.position);
  const labeledSites = sites.length <= 12 ? sites.filter((site, i) => i === 0 || x(site.position) - x(sites[i - 1].position) > 62) : [];

  const fit = () => setViewport({ start: 0, span: length });
  const zoom = (factor: number) => {
    const newSpan = Math.max(MIN_SPAN, Math.min(length, span * factor));
    const center = visibleStart + span / 2;
    setViewport({ start: Math.max(0, Math.min(length - newSpan, center - newSpan / 2)), span: newSpan });
  };
  const jump = () => {
    const n = Number(goTo.replace(/,/g, ''));
    if (!Number.isInteger(n) || n < 1 || n > length) { setMessage(`Enter a base from 1 to ${length.toLocaleString()}.`); return; }
    setMessage(''); revealRange(n - 1, n - 1);
  };

  return <div className={styles.workspace} ref={containerRef}>
    <div className={styles.toolbar}>
      <strong>Linear map</strong><span>{length.toLocaleString()} bp</span>
      <button onClick={() => zoom(0.5)} title="Zoom in"><Plus size={15}/></button>
      <button onClick={() => zoom(2)} title="Zoom out"><Minus size={15}/></button>
      <button onClick={fit}>Fit all</button>
      <label>Go to <input aria-label="Go to map position" value={goTo} onChange={(e) => setGoTo(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && jump()} placeholder="Base #" /></label>
      <button onClick={jump} title="Go to position"><Crosshair size={15}/></button>
      <label><input type="checkbox" checked={showFeatures} onChange={(e) => setShowFeatures(e.target.checked)}/> Features</label>
      <label><input type="checkbox" checked={showREsites} onChange={toggleREsites}/> Enzymes</label>
      <button onClick={() => { setEditFeatureId(null); setEditorOpen(true); }}>Add feature</button>
    </div>
    {message && <div className={styles.message} role="status">{message}</div>}
    {!sequence || !length ? <div className={styles.empty}>Open a sequence to see its linear map.</div> : <>
      <div className={styles.overview} onClick={(e) => { const rect = e.currentTarget.getBoundingClientRect(); const center = ((e.clientX - rect.left) / rect.width) * length; setViewport({ start: Math.max(0, Math.min(length - span, center - span / 2)), span }); }}>
        <div className={styles.overviewWindow} style={{ left: `${(visibleStart / length) * 100}%`, width: `${(span / length) * 100}%` }} />
      </div>
      <div className={styles.regionLabel}><span>VIEWPORT <b>{(Math.floor(visibleStart) + 1).toLocaleString()}–{Math.ceil(visibleEnd).toLocaleString()} bp</b></span><span>{dense ? `${features.length.toLocaleString()} features summarized; zoom in for labels` : overflow ? `${overflow} overlapping segments hidden; see Features for all` : `${features.length.toLocaleString()} feature segments · ${sites.length.toLocaleString()} enzyme sites`}</span></div>
      <div className={styles.mapScroller}>
        <svg width="100%" height={mapHeight} viewBox={`0 0 ${width} ${mapHeight}`} role="img" aria-label="Linear DNA map" onPointerDown={(e) => { if ((e.target as Element).closest('[data-feature]')) return; const p = positionAt(e.clientX, e.currentTarget.getBoundingClientRect()); setDragStart(p); setSelection(p, p); setSelectedFeature(null); e.currentTarget.setPointerCapture(e.pointerId); }} onPointerMove={(e) => { if (dragStart !== null) setSelection(dragStart, positionAt(e.clientX, e.currentTarget.getBoundingClientRect())); }} onPointerUp={(e) => { setDragStart(null); if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId); }}>
          <rect x={0} y={0} width={width} height={mapHeight} fill="#111820" />
          <rect x={LEFT} y={18} width={plotWidth} height={54} rx={5} fill="#19242d" stroke="#344652" />
          <rect x={LEFT} y={88} width={plotWidth} height={featureBandHeight} rx={6} fill="#19242d" stroke="#344652" />
          <rect x={LEFT} y={enzymeY} width={plotWidth} height={40} rx={5} fill="#19242d" stroke="#344652" />
          <text x={12} y={47} fill="#9db0bd" fontSize="10" fontWeight="700">POSITION</text>
          <text x={12} y={112} fill="#9db0bd" fontSize="10" fontWeight="700">FEATURES</text>
          <text x={12} y={enzymeY + 23} fill="#9db0bd" fontSize="10" fontWeight="700">ENZYMES</text>
          {ticks.map((t) => <g key={t}><line x1={x(t)} x2={x(t)} y1={65} y2={enzymeY - 8} stroke="#30424e" strokeDasharray="3 5"/><line x1={x(t)} x2={x(t)} y1={59} y2={72} stroke="#9db0bd"/><text x={x(t)} y={45} textAnchor="middle" fill="#d3e4ec" fontSize="11" fontFamily="monospace">{(t + 1).toLocaleString()}</text></g>)}
          <line x1={LEFT} x2={width - RIGHT} y1={77} y2={77} stroke="#9db0bd" strokeWidth={2}/>
          {selectionStart !== null && selectionEnd !== null && <rect x={Math.max(LEFT, x(selectionStart))} y={74} width={Math.max(2, Math.min(width - RIGHT, x(selectionEnd + 1)) - Math.max(LEFT, x(selectionStart)))} height={featureBandHeight + 14} fill="#62baff" opacity={0.2} pointerEvents="none"/>}
          {showFeatures && dense && density.map((count, i) => count > 0 && <rect key={i} x={LEFT + i * plotWidth / density.length} y={enzymeY - 25 - 130 * count / peakDensity} width={Math.max(1, plotWidth / density.length)} height={130 * count / peakDensity} fill="#cf669e" opacity={0.35 + 0.55 * count / peakDensity} pointerEvents="none"><title>{count} feature segments near {(Math.floor(visibleStart + i * span / density.length) + 1).toLocaleString()}</title></rect>)}
          {showFeatures && drawn.map(({ feature, interval, lane }, i) => { const s = Math.max(visibleStart, interval.start); const e = Math.min(visibleEnd, interval.end + 1); const x1 = x(s), w = Math.max(3, x(e) - x1); const y = 123 + lane * 32; return <g key={`${feature.id}-${interval.start}-${i}`} data-feature={feature.id} onClick={() => revealRange(interval.start, interval.end, feature.id)} onDoubleClick={() => { setEditFeatureId(feature.id); setEditorOpen(true); }} style={{ cursor:'pointer' }}><title>{feature.name} · {(interval.start + 1).toLocaleString()}–{(interval.end + 1).toLocaleString()} · {feature.type}</title><rect x={x1} y={y} width={w} height={24} rx={3} fill={feature.color} stroke={selectedFeatureId === feature.id ? '#fff' : '#26343e'} strokeWidth={selectedFeatureId === feature.id ? 2.5 : 1}/>{w > 22 && <path d={feature.strand === '-' ? `M ${x1+3} ${y+12} l 8 -7 v 14 z` : `M ${x1+w-3} ${y+12} l -8 -7 v 14 z`} fill="#14202a" opacity={0.7}/>}{w > 60 && <text x={x1 + (feature.strand === '-' ? 15 : 6)} y={y + 16} fill="#10151c" fontSize={11} fontWeight="bold" pointerEvents="none">{feature.name.slice(0, Math.max(1, Math.floor((w - 20) / 7)))}</text>}</g>; })}
          {sites.map((site, i) => <g key={`${site.enzymeName}-${site.position}-${i}`}><title>{site.enzymeName} at {(site.position + 1).toLocaleString()}</title><line x1={x(site.position)} x2={x(site.position)} y1={enzymeY + 3} y2={enzymeY + 37} stroke={site.unique ? '#ffca73' : '#8dcdf7'} strokeWidth={site.unique ? 2.5 : 1.5}/></g>)}
          {labeledSites.map((site, i) => <text key={`${site.enzymeName}-${i}`} x={x(site.position) + 4} y={enzymeY + 12 + (i % 2) * 16} fill={site.unique ? '#ffca73' : '#8dcdf7'} fontSize={10} fontWeight="600">{site.enzymeName}</text>)}
          <text x={LEFT} y={mapHeight - 7} fill="#b2c4cf" fontSize="11">5′</text><text x={width - RIGHT} y={mapHeight - 7} textAnchor="end" fill="#b2c4cf" fontSize="11">3′</text>
        </svg>
      </div>
      <div className={styles.hint}><Search size={13}/> Click and drag to select bases. Click a feature to inspect it; double-click to edit.</div>
    </>}
    <AnnotationEditor open={editorOpen} onClose={() => setEditorOpen(false)} featureToEdit={sequence?.features.find((f) => f.id === editFeatureId) ?? null} initialRange={selectionStart !== null && selectionEnd !== null ? { start: selectionStart, end: selectionEnd } : null}/>
  </div>;
}
