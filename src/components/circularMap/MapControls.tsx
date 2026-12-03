import { useState } from 'react';
import { useViewStore, useSequenceStore } from '@/stores';
import { IconButton } from '@/components/common';
import { ExportDialog, ExportFormat } from '@/components/export';
import { exportMapToSvg, exportMapToPng } from '@/lib/export';
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  RotateCw,
  Tag,
  Scissors,
  Download,
  Image as ImageIcon,
  Activity
} from 'lucide-react';
import styles from './MapControls.module.css';

export default function MapControls() {
  const { sequence } = useSequenceStore();
  const {
    mapZoom,
    setMapZoom,
    rotateMap,
    showMapLabels,
    toggleMapLabels,
    showREsites,
    toggleREsites,
    showGCRing,
    toggleGCRing
  } = useViewStore();

  const [isExportDialogOpen, setIsExportDialogOpen] = useState(false);
  const [exportDialogFormat, setExportDialogFormat] = useState<ExportFormat>('svg');

  const handleZoomIn = () => setMapZoom(Math.min(5, mapZoom + 0.25));
  const handleZoomOut = () => setMapZoom(Math.max(0.5, mapZoom - 0.25));
  const handleRotateCcw = () => rotateMap(-15);
  const handleRotateCw = () => rotateMap(15);

  const handleExportSvg = () => {
    const svgEl = document.querySelector('svg[data-map-export]') as SVGSVGElement | null;
    if (svgEl && sequence) {
      const filename = (sequence.name || 'plasmid_map').replace(/[^a-zA-Z0-9_-]/g, '_');
      exportMapToSvg(svgEl, filename);
    } else {
      setExportDialogFormat('svg');
      setIsExportDialogOpen(true);
    }
  };

  const handleExportPng = () => {
    const svgEl = document.querySelector('svg[data-map-export]') as SVGSVGElement | null;
    if (svgEl && sequence) {
      const filename = (sequence.name || 'plasmid_map').replace(/[^a-zA-Z0-9_-]/g, '_');
      exportMapToPng(svgEl, filename, 2).catch((err) => {
        console.error('PNG export error:', err);
        setExportDialogFormat('png');
        setIsExportDialogOpen(true);
      });
    } else {
      setExportDialogFormat('png');
      setIsExportDialogOpen(true);
    }
  };

  return (
    <>
      <div className={styles.controls}>
        <IconButton tooltip="Zoom In" onClick={handleZoomIn} disabled={mapZoom >= 5} icon={<ZoomIn size={16} />} />
        <IconButton tooltip="Zoom Out" onClick={handleZoomOut} disabled={mapZoom <= 0.5} icon={<ZoomOut size={16} />} />

        <div className={styles.separator} />

        <IconButton tooltip="Rotate CCW" onClick={handleRotateCcw} icon={<RotateCcw size={16} />} />
        <IconButton tooltip="Rotate CW" onClick={handleRotateCw} icon={<RotateCw size={16} />} />

        <div className={styles.separator} />

        <IconButton
          tooltip="Toggle RE Sites"
          onClick={toggleREsites}
          variant={showREsites ? 'active' : 'default'}
          icon={<Scissors size={16} />}
        />
        <IconButton
          tooltip="Toggle Labels"
          onClick={toggleMapLabels}
          variant={showMapLabels ? 'active' : 'default'}
          icon={<Tag size={16} />}
        />
        <IconButton tooltip="Toggle GC content ring" onClick={toggleGCRing} variant={showGCRing ? 'active' : 'default'} icon={<Activity size={16} />} />

        <div className={styles.separator} />

        <IconButton tooltip="Export SVG (Vector)" onClick={handleExportSvg} icon={<Download size={16} />} />
        <IconButton tooltip="Export PNG (High-Res)" onClick={handleExportPng} icon={<ImageIcon size={16} />} />
      </div>

      <ExportDialog
        open={isExportDialogOpen}
        onClose={() => setIsExportDialogOpen(false)}
        defaultFormat={exportDialogFormat}
      />
    </>
  );
}
