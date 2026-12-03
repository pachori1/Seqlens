import { useEffect, useRef, useState, useMemo } from 'react';
import * as d3 from 'd3';
import { Activity } from 'lucide-react';
import { useSequenceStore, useSelectionStore } from '@/stores';
import { useGCContent } from '@/hooks/useGCContent';
import { formatBP, formatPercent, formatPosition } from '@/lib/utils';
import type { GCDataPoint } from '@/types/sequence';
import styles from './GCContentChart.module.css';

const WINDOW_SIZES = [50, 100, 250, 500];

interface HoverInfo {
  point: GCDataPoint;
  x: number;
  y: number;
}

/**
 * Interactive D3.js line chart visualizing GC content across a sliding window.
 * Features a 50% baseline reference line, smooth linear gradient shading under the curve,
 * interactive crosshairs, customizable window sizes, and click-to-select functionality.
 */
export function GCContentChart() {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const [dimensions, setDimensions] = useState({ width: 600, height: 280 });
  const [hoverInfo, setHoverInfo] = useState<HoverInfo | null>(null);

  const sequence = useSequenceStore((state) => state.sequence);
  const setSelection = useSelectionStore((state) => state.setSelection);
  const { windowData, gcPercent, windowSize, setWindowSize } = useGCContent();

  const seqLen = sequence?.sequence.length ?? 0;

  // Track container dimensions via ResizeObserver
  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      if (entries.length === 0) return;
      const { width, height } = entries[0].contentRect;
      if (width > 0 && height > 0) {
        setDimensions({ width, height });
      }
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  // Compute min and max GC in sliding window data
  const { minGC, maxGC } = useMemo(() => {
    if (windowData.length === 0) return { minGC: 0, maxGC: 0 };
    let min = 1;
    let max = 0;
    for (const d of windowData) {
      if (d.gc < min) min = d.gc;
      if (d.gc > max) max = d.gc;
    }
    return { minGC: min * 100, maxGC: max * 100 };
  }, [windowData]);

  // Render D3 chart
  useEffect(() => {
    if (!svgRef.current || !sequence || windowData.length === 0) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const { width, height } = dimensions;
    const margin = { top: 16, right: 30, bottom: 32, left: 48 };
    const innerWidth = Math.max(10, width - margin.left - margin.right);
    const innerHeight = Math.max(10, height - margin.top - margin.bottom);

    // Defs: Gradients
    const defs = svg.append('defs');

    // Area gradient
    const areaGrad = defs
      .append('linearGradient')
      .attr('id', 'gc-area-gradient')
      .attr('x1', '0')
      .attr('y1', '0')
      .attr('x2', '0')
      .attr('y2', '1');

    areaGrad.append('stop').attr('offset', '0%').attr('stop-color', '#0969DA').attr('stop-opacity', 0.25);
    areaGrad.append('stop').attr('offset', '100%').attr('stop-color', '#0969DA').attr('stop-opacity', 0.02);

    // Line gradient
    const lineGrad = defs
      .append('linearGradient')
      .attr('id', 'gc-line-gradient')
      .attr('x1', '0')
      .attr('y1', '0')
      .attr('x2', '0')
      .attr('y2', '1');

    lineGrad.append('stop').attr('offset', '0%').attr('stop-color', '#1A7F37');
    lineGrad.append('stop').attr('offset', '50%').attr('stop-color', '#0969DA');
    lineGrad.append('stop').attr('offset', '100%').attr('stop-color', '#CF222E');

    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

    // Scales
    const xScale = d3.scaleLinear().domain([1, seqLen]).range([0, innerWidth]);
    const yScale = d3.scaleLinear().domain([0, 100]).range([innerHeight, 0]);

    // Gridlines
    const yTicks = [0, 25, 50, 75, 100];
    g.selectAll('.grid-line')
      .data(yTicks)
      .enter()
      .append('line')
      .attr('class', 'grid-line')
      .attr('x1', 0)
      .attr('x2', innerWidth)
      .attr('y1', (d) => yScale(d))
      .attr('y2', (d) => yScale(d))
      .attr('stroke', '#E1E4E8')
      .attr('stroke-width', 1);

    // 50% Baseline reference line
    const baseLineG = g.append('g');
    baseLineG
      .append('line')
      .attr('x1', 0)
      .attr('x2', innerWidth)
      .attr('y1', yScale(50))
      .attr('y2', yScale(50))
      .attr('stroke', '#9A6700')
      .attr('stroke-width', 1.2)
      .attr('stroke-dasharray', '4,4')
      .attr('opacity', 0.8);

    baseLineG
      .append('text')
      .attr('x', innerWidth - 6)
      .attr('y', yScale(50) - 4)
      .attr('text-anchor', 'end')
      .attr('fill', '#9A6700')
      .attr('font-size', '10px')
      .attr('font-weight', '500')
      .attr('font-family', 'IBM Plex Mono, monospace')
      .text('50% GC baseline');

    // Area Generator
    const areaGen = d3
      .area<GCDataPoint>()
      .x((d) => xScale(d.position))
      .y0(innerHeight)
      .y1((d) => yScale(d.gc * 100))
      .curve(d3.curveMonotoneX);

    g.append('path')
      .datum(windowData)
      .attr('d', areaGen)
      .attr('fill', 'url(#gc-area-gradient)');

    // Line Generator
    const lineGen = d3
      .line<GCDataPoint>()
      .x((d) => xScale(d.position))
      .y((d) => yScale(d.gc * 100))
      .curve(d3.curveMonotoneX);

    g.append('path')
      .datum(windowData)
      .attr('d', lineGen)
      .attr('fill', 'none')
      .attr('stroke', 'url(#gc-line-gradient)')
      .attr('stroke-width', 2);

    // X Axis
    const xAxis = d3
      .axisBottom(xScale)
      .ticks(Math.max(3, Math.floor(innerWidth / 80)))
      .tickFormat((d) => formatPosition(d as number));

    const xAxisG = g
      .append('g')
      .attr('transform', `translate(0,${innerHeight})`)
      .call(xAxis);

    xAxisG.selectAll('text')
      .attr('font-family', 'IBM Plex Mono, monospace')
      .attr('font-size', '10px')
      .attr('fill', '#57606A');
    xAxisG.selectAll('line').attr('stroke', '#D0D7DE');
    xAxisG.select('.domain').attr('stroke', '#D0D7DE');

    // Y Axis
    const yAxis = d3
      .axisLeft(yScale)
      .tickValues(yTicks)
      .tickFormat((d) => `${d}%`);

    const yAxisG = g.append('g').call(yAxis);
    yAxisG.selectAll('text')
      .attr('font-family', 'IBM Plex Mono, monospace')
      .attr('font-size', '10px')
      .attr('fill', '#57606A');
    yAxisG.selectAll('line').attr('stroke', '#D0D7DE');
    yAxisG.select('.domain').attr('stroke', '#D0D7DE');

    // Interactive Crosshair Elements
    const crosshairG = g.append('g').attr('class', 'crosshair').style('display', 'none');

    const vLine = crosshairG
      .append('line')
      .attr('y1', 0)
      .attr('y2', innerHeight)
      .attr('stroke', '#8C959F')
      .attr('stroke-width', 1)
      .attr('stroke-dasharray', '3,3');

    const dot = crosshairG
      .append('circle')
      .attr('r', 4)
      .attr('fill', '#0969DA')
      .attr('stroke', '#FFFFFF')
      .attr('stroke-width', 2);

    // Bisector for fast mouse lookup
    const bisect = d3.bisector((d: GCDataPoint) => d.position).center;

    // Overlay Rect for Pointer Events
    g.append('rect')
      .attr('width', innerWidth)
      .attr('height', innerHeight)
      .attr('fill', 'transparent')
      .style('cursor', 'crosshair')
      .on('pointermove', function (event) {
        const [mx] = d3.pointer(event);
        const pos = xScale.invert(mx);
        const index = bisect(windowData, pos);
        const point = windowData[index];
        if (!point) return;

        const cx = xScale(point.position);
        const cy = yScale(point.gc * 100);

        crosshairG.style('display', null);
        vLine.attr('x1', cx).attr('x2', cx);
        dot.attr('cx', cx).attr('cy', cy);

        setHoverInfo({
          point,
          x: cx + margin.left,
          y: cy + margin.top,
        });
      })
      .on('pointerleave', function () {
        crosshairG.style('display', 'none');
        setHoverInfo(null);
      })
      .on('click', function (event) {
        const [mx] = d3.pointer(event);
        const pos = xScale.invert(mx);
        const index = bisect(windowData, pos);
        const point = windowData[index];
        if (!point) return;

        const halfWin = Math.floor(windowSize / 2);
        const selStart = Math.max(0, point.position - halfWin);
        const selEnd = Math.min(seqLen - 1, point.position + halfWin);
        setSelection(selStart, selEnd);
      });
  }, [sequence, windowData, dimensions, seqLen, windowSize, setSelection]);

  if (!sequence || seqLen === 0) {
    return (
      <div className={styles.container}>
        <div className={styles.topBar}>
          <div className={styles.titleGroup}>
            <Activity size={16} className={styles.titleIcon} />
            <span className={styles.title}>GC Content Distribution</span>
          </div>
        </div>
        <div className={styles.emptyState}>
          <p className={styles.emptyStateText}>No sequence available to plot GC content.</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      {/* Top Header */}
      <div className={styles.topBar}>
        <div className={styles.titleGroup}>
          <Activity size={16} className={styles.titleIcon} />
          <span className={styles.title}>GC Content Profile</span>
        </div>

        <div className={styles.statsGroup}>
          <span className={styles.statBadge}>
            <span className={styles.statLabel}>Avg GC:</span>
            <span className={`${styles.statVal} ${styles.statValGC}`}>
              {formatPercent(gcPercent, 1)}
            </span>
          </span>
          <span className={styles.statBadge}>
            <span className={styles.statLabel}>Range:</span>
            <span className={styles.statVal}>
              {formatPercent(minGC, 1)} – {formatPercent(maxGC, 1)}
            </span>
          </span>
        </div>
      </div>

      {/* Toolbar: Window size and legend */}
      <div className={styles.toolbar}>
        <div className={styles.windowSelector}>
          <span className={styles.selectorLabel}>Sliding Window:</span>
          <div className={styles.buttonGroup}>
            {WINDOW_SIZES.map((size) => (
              <button
                key={size}
                type="button"
                className={`${styles.windowBtn} ${windowSize === size ? styles.windowBtnActive : ''}`}
                onClick={() => setWindowSize(size)}
              >
                {size} bp
              </button>
            ))}
          </div>
        </div>

        <div className={styles.legend}>
          <div className={styles.legendItem}>
            <div className={`${styles.legendDot} ${styles.legendGreen}`} />
            <span>&gt;50% GC</span>
          </div>
          <div className={styles.legendItem}>
            <div className={`${styles.legendDot} ${styles.legendRed}`} />
            <span>&lt;50% GC</span>
          </div>
          <div className={styles.legendItem}>
            <div className={`${styles.legendLine} ${styles.legendGold}`} />
            <span>50% Baseline</span>
          </div>
        </div>
      </div>

      {/* Chart Canvas */}
      <div ref={containerRef} className={styles.chartWrapper}>
        <svg ref={svgRef} className={styles.svg} />

        {hoverInfo && (
          <div
            className={styles.tooltip}
            style={{
              left: `${hoverInfo.x}px`,
              top: `${hoverInfo.y}px`,
            }}
          >
            <div className={styles.tooltipPos}>
              Position: {formatBP(hoverInfo.point.position)}
            </div>
            <div className={styles.tooltipRow}>
              <span>GC:</span>
              <span className={styles.tooltipGC}>
                {formatPercent(hoverInfo.point.gc * 100, 1)}
              </span>
            </div>
            <div className={styles.tooltipRow}>
              <span>AT:</span>
              <span className={styles.tooltipAT}>
                {formatPercent((1 - hoverInfo.point.gc) * 100, 1)}
              </span>
            </div>
            <div className={styles.tooltipHint}>Click to select window</div>
          </div>
        )}
      </div>
    </div>
  );
}

export default GCContentChart;
