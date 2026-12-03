import { useEffect, useMemo, useRef, useState } from 'react';
import { FixedSizeList } from 'react-window';
import { Copy, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useSelectionStore, useSequenceStore } from '@/stores';
import { featureLength } from '@/lib/bio/featureIntervals';
import type { Feature } from '@/types/sequence';
import AnnotationEditor from './AnnotationEditor';
import styles from './FeatureWorkspace.module.css';

export default function FeatureWorkspace() {
  const { sequence, removeFeature, duplicateFeature } = useSequenceStore();
  const { selectedFeatureId, revealRange } = useSelectionStore();
  const [query, setQuery] = useState('');
  const [type, setType] = useState('all');
  const [editFeature, setEditFeature] = useState<Feature | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [height, setHeight] = useState(500);
  const paneRef = useRef<HTMLDivElement>(null);
  const length = sequence?.sequence.length ?? 0;
  useEffect(() => {
    if (!paneRef.current) return;
    const observer = new ResizeObserver(([entry]) => setHeight(entry.contentRect.height));
    observer.observe(paneRef.current);
    return () => observer.disconnect();
  }, []);
  const types = useMemo(() => ['all', ...new Set(sequence?.features.map((f) => f.type) ?? [])], [sequence]);
  const features = useMemo(() => (sequence?.features ?? []).filter((feature) => {
    const q = query.toLowerCase().trim();
    return (type === 'all' || feature.type === type) && (!q || feature.name.toLowerCase().includes(q) || feature.notes.toLowerCase().includes(q) || feature.type.toLowerCase().includes(q));
  }).sort((a, b) => a.start - b.start || a.name.localeCompare(b.name)), [sequence, query, type]);
  const openEditor = (feature: Feature | null) => { setEditFeature(feature); setEditorOpen(true); };
  return <div className={styles.workspace}>
    <div className={styles.header}><strong>Features</strong><span>{(sequence?.features.length ?? 0).toLocaleString()} annotations</span><button onClick={() => openEditor(null)}><Plus size={15}/> Add feature</button></div>
    <div className={styles.filters}><label className={styles.search}><Search size={14}/><input aria-label="Search features" placeholder="Search names, notes or types" value={query} onChange={(e) => setQuery(e.target.value)}/></label><select aria-label="Filter feature type" value={type} onChange={(e) => setType(e.target.value)}>{types.map((value) => <option key={value} value={value}>{value === 'all' ? 'All types' : value}</option>)}</select><span>{features.length.toLocaleString()} shown</span></div>
    <div className={styles.columns}><span>Name / type</span><span>Location</span><span>Length</span><span>Strand</span><span>Actions</span></div>
    <div className={styles.listPane} ref={paneRef}>
      {features.length === 0 ? <div className={styles.empty}>{sequence ? 'No matching features. Select a region and add one.' : 'Open a sequence to view features.'}</div> : <FixedSizeList height={height} width="100%" itemCount={features.length} itemSize={48} overscanCount={8}>
        {({ index, style }) => { const feature = features[index]; const first = feature.segments?.[0]; const location = feature.segments?.length ? feature.segments.map((segment) => `${(segment.start + 1).toLocaleString()}–${(segment.end + 1).toLocaleString()}`).join(', ') : `${(feature.start + 1).toLocaleString()}–${(feature.end + 1).toLocaleString()}`; return <div style={style} className={`${styles.row} ${selectedFeatureId === feature.id ? styles.selected : ''}`} onClick={() => revealRange(first?.start ?? feature.start, first?.end ?? feature.end, feature.id)}>
          <span className={styles.name}><i style={{ background: feature.color }}/><span title={feature.name}>{feature.name}</span><small>{feature.type}</small></span>
          <span title={location}>{location}</span>
          <span>{featureLength(feature, length).toLocaleString()} bp</span><span>{feature.strand === '+' ? '→ Forward' : '← Reverse'}</span>
          <span className={styles.actions}><button title="Edit feature" onClick={(e) => { e.stopPropagation(); openEditor(feature); }}><Pencil size={14}/></button><button title="Duplicate feature" onClick={(e) => { e.stopPropagation(); duplicateFeature(feature.id); }}><Copy size={14}/></button><button title="Delete feature" onClick={(e) => { e.stopPropagation(); removeFeature(feature.id); }}><Trash2 size={14}/></button></span>
        </div>; }}
      </FixedSizeList>}
    </div>
    <AnnotationEditor open={editorOpen} onClose={() => setEditorOpen(false)} featureToEdit={editFeature}/>
  </div>;
}
