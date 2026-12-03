import type { Feature } from '@/types/sequence';
import { formatBP, formatRange } from '@/lib/utils';
import styles from './MapTooltip.module.css';

export interface TooltipData {
  feature?: Feature;
  enzymeName?: string;
  position?: number;
}

interface MapTooltipProps {
  data: TooltipData;
  x: number;
  y: number;
}

export default function MapTooltip({ data, x, y }: MapTooltipProps) {
  return (
    <div className={styles.tooltip} style={{ left: x + 12, top: y + 12 }}>
      {data.feature && (
        <>
          <div className={styles.header}>
            <div className={styles.colorDot} style={{ background: data.feature.color }} />
            <strong className={styles.name}>{data.feature.name}</strong>
          </div>
          <div className={styles.row}><span>Type</span><span>{data.feature.type}</span></div>
          <div className={styles.row}>
            <span>Position</span>
            <span>{formatRange(data.feature.start, data.feature.end)}</span>
          </div>
          <div className={styles.row}>
            <span>Length</span>
            <span>{formatBP(data.feature.end - data.feature.start + 1)}</span>
          </div>
          <div className={styles.row}><span>Strand</span><span>{data.feature.strand}</span></div>
          {data.feature.notes && <div className={styles.notes}>{data.feature.notes}</div>}
        </>
      )}
      {data.enzymeName && (
        <>
          <div className={styles.header}>
            <strong className={styles.name}>{data.enzymeName}</strong>
          </div>
          <div className={styles.row}>
            <span>Position</span>
            <span>{data.position !== undefined ? formatBP(data.position) : ''}</span>
          </div>
        </>
      )}
    </div>
  );
}
