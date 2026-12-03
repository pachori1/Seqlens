import { useEffect, useRef, useState, useMemo } from 'react';
import * as d3 from 'd3';
import { useSequenceStore, useViewStore, useEnzymeStore, useSelectionStore } from '@/stores';
import { gcContentSlidingWindow, gcContentPercent } from '@/lib/bio';
import { formatBP } from '@/lib/utils';
import { featureColor } from '@/lib/utils/colors';
import type { Feature } from '@/types/sequence';
import { featureIntervals } from '@/lib/bio/featureIntervals';

import MapControls from './MapControls';
import MapTooltip, { TooltipData } from './MapTooltip';
import styles from './CircularMap.module.css';

const posToAngle = (pos: number, seqLen: number): number => {
  return (pos / seqLen) * 2 * Math.PI;
};

interface FeatureTrackLayout {
  feature: Feature;
  trackIndex: number;
  startAngle: number;
  endAngle: number;
}

export default function CircularMap() {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const [width, setWidth] = useState(640);
  const [height, setHeight] = useState(640);

  const { sequence } = useSequenceStore();
  const {
    mapZoom,
    setMapZoom,
    mapRotation,
    rotateMap,
    showMapLabels,
    showGCRing,
    showREsites
  } = useViewStore();
  const { cutSitesByEnzyme } = useEnzymeStore();
  const { selectionStart, selectionEnd, selectedFeatureId, setSelection, revealRange } = useSelectionStore();
  const denseFeatures = (sequence?.features.length ?? 0) > 400;
  const densityBins = useMemo(() => {
    if (!sequence || !denseFeatures) return [];
    const counts = Array<number>(180).fill(0);
    const len = sequence.sequence.length;
    for (const feature of sequence.features) for (const interval of featureIntervals(feature, len)) {
      const first = Math.max(0, Math.floor(interval.start / len * counts.length));
      const last = Math.min(counts.length - 1, Math.floor(interval.end / len * counts.length));
      for (let i = first; i <= last; i++) counts[i]++;
    }
    return counts;
  }, [sequence, denseFeatures]);
  const gcWindowData = useMemo(() => {
    if (!sequence || !showGCRing || sequence.sequence.length <= 50) return [];
    const len = sequence.sequence.length;
    const windowSize = Math.max(20, Math.floor(len / 100));
    return gcContentSlidingWindow(sequence.sequence, windowSize, Math.max(5, Math.floor(windowSize / 2)));
  }, [sequence?.sequence, showGCRing]);
  const gcPct = useMemo(() => sequence ? gcContentPercent(sequence.sequence).toFixed(1) : '0.0', [sequence?.sequence]);

  const [tooltipData, setTooltipData] = useState<TooltipData | null>(null);
  const [tooltipX, setTooltipX] = useState(0);
  const [tooltipY, setTooltipY] = useState(0);

  const tooltipStateRef = useRef({ setTooltipData, setTooltipX, setTooltipY });

  // Responsive resize observer
  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      if (entries.length === 0) return;
      const { width: w, height: h } = entries[0].contentRect;
      if (w > 0 && h > 0) {
        setWidth(w);
        setHeight(h);
      }
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  // Multi-track collision layout
  const layoutFeatures = useMemo((): FeatureTrackLayout[] => {
    if (!sequence || !sequence.features) return [];
    const seqLen = sequence.sequence.length;
    const tracks: Array<Array<{ start: number; end: number }>> = [];

    const landmarks = denseFeatures
      ? sequence.features.filter((feat) => ['primer_bind', 'rep_origin', 'resistance', 'promoter'].includes(feat.type))
      : [];
    const landmarkStep = Math.max(1, Math.ceil(landmarks.length / 28));
    const visibleFeatures = denseFeatures
      ? [...landmarks.filter((_, index) => index % landmarkStep === 0), ...sequence.features.filter((feat) => feat.id === selectedFeatureId && !landmarks.some((item) => item.id === feat.id))]
      : sequence.features;
    return visibleFeatures.map((feat) => {
      const start = feat.start;
      const end = feat.end;
      let trackIndex = 0;

      while (true) {
        if (!tracks[trackIndex]) {
          tracks[trackIndex] = [{ start, end }];
          break;
        }
        const collides = tracks[trackIndex].some((t) => {
          // Allow 5 bp buffer between features in the same track
          return Math.max(t.start - 5, start - 5) <= Math.min(t.end + 5, end + 5);
        });

        if (!collides) {
          tracks[trackIndex].push({ start, end });
          break;
        }
        trackIndex++;
      }

      return {
        feature: feat,
        trackIndex,
        startAngle: posToAngle(start, seqLen),
        endAngle: posToAngle(end, seqLen)
      };
    });
  }, [sequence, denseFeatures, selectedFeatureId]);

  // Main D3 Rendering
  useEffect(() => {
    if (!svgRef.current || !sequence) return;
    const svg = d3.select(svgRef.current);
    const seqLen = sequence.sequence.length || 1;
    const cx = width / 2;
    const cy = height / 2;

    svg.selectAll('*').remove();
    svg.append('rect').attr('width', width).attr('height', height).attr('fill', '#111820');

    // Defs for filters and gradients
    const defs = svg.append('defs');
    const dropShadow = defs
      .append('filter')
      .attr('id', 'featureShadow')
      .attr('x', '-10%')
      .attr('y', '-10%')
      .attr('width', '130%')
      .attr('height', '130%');
    dropShadow.append('feDropShadow').attr('dx', 0).attr('dy', 1).attr('stdDeviation', 1.5).attr('flood-opacity', 0.15);

    // Dynamic radius sizing based on available dimensions
    const baseRadius = Math.max(115, Math.min(width, height) / 2 - 88);
    const TRACK_HEIGHT = 16;
    const maxTrack = layoutFeatures.reduce((max, f) => Math.max(max, f.trackIndex), 0);
    const backboneRadius = baseRadius;
    const featureBaseRadius = backboneRadius + 14;
    const gcRingRadius = backboneRadius - 26;
    const gcRingWidth = 14;

    const mainG = svg.append('g').attr('transform', `translate(${cx},${cy}) rotate(${mapRotation})`);

    // 0. Active Selection Highlight Arc
    if (selectionStart !== null && selectionEnd !== null) {
      const sStart = Math.min(selectionStart, selectionEnd);
      const sEnd = Math.max(selectionStart, selectionEnd);
      const selStartAngle = posToAngle(sStart, seqLen);
      const selEndAngle = posToAngle(sEnd, seqLen);

      const selArcGen = d3.arc<any, any>();
      const selPath = selArcGen({
        startAngle: selStartAngle,
        endAngle: selEndAngle,
        innerRadius: gcRingRadius - gcRingWidth - 10,
        outerRadius: featureBaseRadius + (maxTrack + 1) * (TRACK_HEIGHT + 4) + 12
      });

      mainG
        .append('path')
        .attr('d', selPath)
        .attr('fill', 'rgba(88, 184, 255, 0.22)')
        .attr('stroke', '#69bbff')
        .attr('stroke-width', 1.5)
        .attr('stroke-dasharray', '4,3')
        .attr('pointer-events', 'none');
    }

    // 1. GC Content Heat Ring (Inner)
    if (showGCRing && gcWindowData.length) {
      const colorScale = d3
        .scaleLinear<string>()
        .domain([0.3, 0.5, 0.7])
        .range(['#3797d1', '#566674', '#d18a51']);

      const gcArcGen = d3.arc<any, any>();
      for (let i = 0; i < gcWindowData.length; i++) {
        const { position, gc } = gcWindowData[i];
        const startAngle = posToAngle(position, seqLen);
        const nextPos = gcWindowData[i + 1]?.position ?? seqLen;
        const endAngle = posToAngle(nextPos, seqLen);

        mainG
          .append('path')
          .attr(
            'd',
            gcArcGen({
              startAngle,
              endAngle,
              innerRadius: gcRingRadius - gcRingWidth,
              outerRadius: gcRingRadius
            })
          )
          .attr('fill', colorScale(gc))
          .attr('opacity', 0.85);
      }

      // GC Baseline circle
      mainG
        .append('circle')
        .attr('r', gcRingRadius - gcRingWidth / 2)
        .attr('fill', 'none')
        .attr('stroke', '#708493')
        .attr('stroke-width', 0.75)
        .attr('stroke-dasharray', '2,2')
        .attr('opacity', 0.6);
    }

    // 2. Precision Double-Strand Circular Backbone
    const backboneG = mainG.append('g').attr('class', 'backbone');

    backboneG
      .append('circle')
      .attr('r', backboneRadius)
      .attr('fill', 'none')
      .attr('stroke', '#e2eaf0')
      .attr('stroke-width', 2.5);

    backboneG
      .append('circle')
      .attr('r', backboneRadius - 4)
      .attr('fill', 'none')
      .attr('stroke', '#768996')
      .attr('stroke-width', 1);

    // 3. Base Pair Coordinate Ruler & Radial Ticks
    const tickG = mainG.append('g').attr('class', 'ticks');

    // Determine coordinate tick intervals
    let majorInterval = 1000;
    let minorInterval = 200;
    if (seqLen <= 2000) {
      majorInterval = 200;
      minorInterval = 50;
    } else if (seqLen <= 5000) {
      majorInterval = 500;
      minorInterval = 100;
    } else if (seqLen <= 15000) {
      majorInterval = 1000;
      minorInterval = 200;
    } else {
      majorInterval = 5000;
      minorInterval = 1000;
    }

    // Minor Ticks
    for (let pos = 0; pos < seqLen; pos += minorInterval) {
      if (pos % majorInterval === 0) continue;
      const angle = posToAngle(pos, seqLen);
      const x1 = Math.sin(angle) * (backboneRadius - 4);
      const y1 = -Math.cos(angle) * (backboneRadius - 4);
      const x2 = Math.sin(angle) * (backboneRadius + 3);
      const y2 = -Math.cos(angle) * (backboneRadius + 3);

      tickG.append('line').attr('x1', x1).attr('y1', y1).attr('x2', x2).attr('y2', y2).attr('stroke', '#8a9da9').attr('stroke-width', 1);
    }

    // Major Ticks & Coordinate Text Numbers
    for (let pos = 0; pos < seqLen; pos += majorInterval) {
      const angle = posToAngle(pos, seqLen);
      const x1 = Math.sin(angle) * (backboneRadius - 6);
      const y1 = -Math.cos(angle) * (backboneRadius - 6);
      const x2 = Math.sin(angle) * (backboneRadius + 6);
      const y2 = -Math.cos(angle) * (backboneRadius + 6);

      tickG.append('line').attr('x1', x1).attr('y1', y1).attr('x2', x2).attr('y2', y2).attr('stroke', '#d9e5ec').attr('stroke-width', 1.5);

      if (pos > 0) {
        const textR = backboneRadius - 16;
        const tx = Math.sin(angle) * textR;
        const ty = -Math.cos(angle) * textR;

        tickG
          .append('text')
          .attr('x', tx)
          .attr('y', ty)
          .attr('text-anchor', 'middle')
          .attr('dominant-baseline', 'central')
          .attr('font-family', 'IBM Plex Mono, Courier New, monospace')
          .attr('font-size', '9px')
          .attr('font-weight', '500')
          .attr('fill', '#b8c8d2')
          .text(pos.toLocaleString());
      }
    }

    // Origin Marker (Position 1 at 12 o'clock)
    tickG
      .append('line')
      .attr('x1', 0)
      .attr('y1', -(backboneRadius - 8))
      .attr('x2', 0)
      .attr('y2', -(backboneRadius + 9))
      .attr('stroke', '#ff827c')
      .attr('stroke-width', 2);

    tickG
      .append('text')
      .attr('x', 0)
      .attr('y', -(backboneRadius - 16))
      .attr('text-anchor', 'middle')
      .attr('dominant-baseline', 'central')
      .attr('font-family', 'IBM Plex Mono, monospace')
      .attr('font-size', '10px')
      .attr('font-weight', '700')
      .attr('fill', '#ff827c')
      .text('1');

    // 4. Multi-Track Feature Arcs with Directional Arrow Wedges
    const featuresG = mainG.append('g').attr('class', 'features');
    const arcGen = d3.arc<any, any>();

    if (denseFeatures) {
      const peak = Math.max(1, ...densityBins);
      densityBins.forEach((count, index) => {
        if (!count) return;
        featuresG.append('path')
          .attr('d', arcGen({ startAngle: index / densityBins.length * 2 * Math.PI, endAngle: (index + 1) / densityBins.length * 2 * Math.PI, innerRadius: featureBaseRadius, outerRadius: featureBaseRadius + 14 }))
          .attr('fill', '#9b2c69')
          .attr('opacity', 0.2 + 0.8 * count / peak)
          .append('title').text(`${count} feature segments in this region`);
      });
    }

    for (const item of layoutFeatures) {
      const { feature, trackIndex, startAngle, endAngle } = item;
      const innerR = featureBaseRadius + trackIndex * (TRACK_HEIGHT + 4);
      const outerR = innerR + TRACK_HEIGHT;
      const midR = (innerR + outerR) / 2;
      const color = feature.color || featureColor(feature.type);

      const spanAngle = endAngle >= startAngle ? endAngle - startAngle : 2 * Math.PI - startAngle + endAngle;
      const featG = featuresG
        .append('g')
        .attr('class', 'feature-group')
        .attr('data-id', feature.id)
        .style('cursor', 'pointer');

      // Feature body arc
      const arcPath = arcGen({
        startAngle,
        endAngle,
        innerRadius: innerR,
        outerRadius: outerR
      });

      featG
        .append('path')
        .attr('d', arcPath)
        .attr('fill', color)
          .attr('stroke', selectedFeatureId === feature.id ? '#7fc6ff' : '#1b2932')
        .attr('stroke-width', selectedFeatureId === feature.id ? 3 : 1.5)
        .attr('filter', 'url(#featureShadow)')
        .on('mouseenter', (event) => {
          tooltipStateRef.current.setTooltipData({ feature });
          tooltipStateRef.current.setTooltipX(event.clientX);
          tooltipStateRef.current.setTooltipY(event.clientY);
        })
        .on('mousemove', (event) => {
          tooltipStateRef.current.setTooltipX(event.clientX);
          tooltipStateRef.current.setTooltipY(event.clientY);
        })
        .on('mouseleave', () => {
          tooltipStateRef.current.setTooltipData(null);
        })
        .on('click', () => {
          const first = feature.segments?.[0];
          revealRange(first?.start ?? feature.start, first?.end ?? feature.end, feature.id);
        });

      // Directional arrow wedge
      if (spanAngle > 0.06) {
        const arrowAngle = feature.strand === '+' ? endAngle : startAngle;
        const arrowTipX = Math.sin(arrowAngle) * midR;
        const arrowTipY = -Math.cos(arrowAngle) * midR;

        const offsetAngle = feature.strand === '+' ? -0.035 : 0.035;
        const baseAngle = arrowAngle + offsetAngle;
        const baseHalfW = (TRACK_HEIGHT / 2) + 2;

        const bx1 = Math.sin(baseAngle) * (midR - baseHalfW);
        const by1 = -Math.cos(baseAngle) * (midR - baseHalfW);
        const bx2 = Math.sin(baseAngle) * (midR + baseHalfW);
        const by2 = -Math.cos(baseAngle) * (midR + baseHalfW);

        featG
          .append('polygon')
          .attr('points', `${arrowTipX},${arrowTipY} ${bx1},${by1} ${bx2},${by2}`)
          .attr('fill', color)
          .attr('stroke', '#1b2932')
          .attr('stroke-width', 1.5);
      }

      // Inline label if arc span is wide enough
      if (spanAngle > 0.35 && feature.name) {
        const midAngle = (startAngle + endAngle) / 2;
        const lx = Math.sin(midAngle) * midR;
        const ly = -Math.cos(midAngle) * midR;
        const rotDeg = (midAngle * 180) / Math.PI;
        const textRot = rotDeg > 90 && rotDeg < 270 ? rotDeg + 180 : rotDeg;

        featG
          .append('text')
          .attr('x', lx)
          .attr('y', ly)
          .attr('transform', `rotate(${textRot}, ${lx}, ${ly})`)
          .attr('text-anchor', 'middle')
          .attr('dominant-baseline', 'central')
          .attr('font-family', 'Inter, system-ui, sans-serif')
          .attr('font-size', '10px')
          .attr('font-weight', '600')
          .attr('fill', '#FFFFFF')
          .attr('pointer-events', 'none')
          .style('text-shadow', '0 1px 2px rgba(0,0,0,0.4)')
          .text(feature.name.length > 18 ? feature.name.slice(0, 16) + '…' : feature.name);
      }
    }

    // 5. Outer Radial Labels & Leader Lines
    if (showMapLabels) {
      const labelRadius = featureBaseRadius + (maxTrack + 1) * (TRACK_HEIGHT + 4) + 16;
      const labelsG = mainG.append('g').attr('class', 'map-labels');
      const labelAngles: number[] = [];

      layoutFeatures.forEach((item) => {
        const { feature, startAngle, endAngle, trackIndex } = item;
        const spanAngle = endAngle >= startAngle ? endAngle - startAngle : 2 * Math.PI - startAngle + endAngle;
        if (!feature.name || spanAngle > 0.35) return; // Already rendered inline

        const midAngle = (startAngle + endAngle) / 2;
        if (feature.id !== selectedFeatureId && labelAngles.some((angle) => Math.abs(angle - midAngle) < 0.11)) return;
        labelAngles.push(midAngle);
        const innerFeatureR = featureBaseRadius + trackIndex * (TRACK_HEIGHT + 4) + TRACK_HEIGHT / 2;

        const lineStartX = Math.sin(midAngle) * innerFeatureR;
        const lineStartY = -Math.cos(midAngle) * innerFeatureR;
        const labelX = Math.sin(midAngle) * labelRadius;
        const labelY = -Math.cos(midAngle) * labelRadius;

        // Leader line
        labelsG
          .append('line')
          .attr('x1', lineStartX)
          .attr('y1', lineStartY)
          .attr('x2', labelX)
          .attr('y2', labelY)
          .attr('stroke', '#8195a3')
          .attr('stroke-width', 1);

        const textAnchor = midAngle > Math.PI ? 'end' : 'start';
        const color = feature.color || featureColor(feature.type);

        labelsG
          .append('text')
          .attr('x', labelX + (midAngle > Math.PI ? -4 : 4))
          .attr('y', labelY)
          .attr('text-anchor', textAnchor)
          .attr('dominant-baseline', 'middle')
          .attr('font-family', 'Inter, system-ui, sans-serif')
          .attr('font-size', '11px')
          .attr('font-weight', '600')
          .attr('fill', color)
          .attr('pointer-events', 'none')
          .attr('transform', `rotate(${-mapRotation}, ${labelX}, ${labelY})`)
          .text(feature.name.length > 20 ? feature.name.slice(0, 18) + '…' : feature.name);
      });
    }

    // 6. Restriction Enzyme Cut Site Pins & Labels
    if (showREsites && cutSitesByEnzyme.size > 0) {
      const enzymeG = mainG.append('g').attr('class', 're-sites');
      const pinInnerR = backboneRadius - 2;
      const pinOuterR = backboneRadius + 10;

      let drawnSites = 0;
      cutSitesByEnzyme.forEach((sites, enzymeName) => {
        for (const site of sites) {
          if (drawnSites++ >= 500) continue;
          const angle = posToAngle(site.position, seqLen);
          const x1 = Math.sin(angle) * pinInnerR;
          const y1 = -Math.cos(angle) * pinInnerR;
          const x2 = Math.sin(angle) * pinOuterR;
          const y2 = -Math.cos(angle) * pinOuterR;

          // Cut line tick
          enzymeG
            .append('line')
            .attr('x1', x1)
            .attr('y1', y1)
            .attr('x2', x2)
            .attr('y2', y2)
            .attr('stroke', sites.length === 1 ? '#ffca73' : '#7ac0f0')
            .attr('stroke-width', 1.5)
            .style('cursor', 'pointer')
            .on('mouseenter', (event) => {
              tooltipStateRef.current.setTooltipData({ enzymeName, position: site.position });
              tooltipStateRef.current.setTooltipX(event.clientX);
              tooltipStateRef.current.setTooltipY(event.clientY);
            })
            .on('mousemove', (event) => {
              tooltipStateRef.current.setTooltipX(event.clientX);
              tooltipStateRef.current.setTooltipY(event.clientY);
            })
            .on('mouseleave', () => {
              tooltipStateRef.current.setTooltipData(null);
            });
        }
      });
    }

    // 7. Center Plasmid Summary Hub
    const centerG = svg.append('g').attr('transform', `translate(${cx},${cy})`).attr('class', 'center-hub');

    // Central circular background card
    centerG
      .append('circle')
      .attr('r', gcRingRadius - gcRingWidth - 12)
      .attr('fill', '#151d25')
      .attr('stroke', '#334652')
      .attr('stroke-width', 1)
      .attr('filter', 'url(#featureShadow)');

    // Plasmid Name
    centerG
      .append('text')
      .attr('text-anchor', 'middle')
      .attr('dominant-baseline', 'middle')
      .attr('y', -18)
      .attr('font-family', 'Inter, system-ui, -apple-system, sans-serif')
      .attr('font-size', '17px')
      .attr('font-weight', '700')
      .attr('fill', '#f0f6fa')
      .text(sequence.name.length > 22 ? sequence.name.slice(0, 20) + '…' : sequence.name);

    // Length Pill Badge
    const pillG = centerG.append('g').attr('transform', 'translate(0, 10)');
    pillG
      .append('rect')
      .attr('x', -46)
      .attr('y', -10)
      .attr('width', 92)
      .attr('height', 20)
      .attr('rx', 10)
      .attr('fill', '#23313c')
      .attr('stroke', '#415463')
      .attr('stroke-width', 1);

    pillG
      .append('text')
      .attr('text-anchor', 'middle')
      .attr('dominant-baseline', 'central')
      .attr('font-family', 'IBM Plex Mono, Courier New, monospace')
      .attr('font-size', '11px')
      .attr('font-weight', '600')
      .attr('fill', '#e5f0f6')
      .text(formatBP(seqLen));

    // Topology & GC Ratio
    centerG
      .append('text')
      .attr('text-anchor', 'middle')
      .attr('dominant-baseline', 'middle')
      .attr('y', 34)
      .attr('font-family', 'Inter, system-ui, sans-serif')
      .attr('font-size', '11px')
      .attr('font-weight', '500')
      .attr('fill', '#9fb4c1')
      .text(`${sequence.topology || 'circular'} • ${gcPct}% GC`);
  }, [
    sequence,
    mapZoom,
    mapRotation,
    showREsites,
    showMapLabels,
    showGCRing,
    cutSitesByEnzyme,
    layoutFeatures,
    selectedFeatureId,
    denseFeatures,
    densityBins,
    gcWindowData,
    gcPct,
    width,
    height,
    selectionStart,
    selectionEnd,
    setSelection,
    revealRange
  ]);

  // Mouse wheel zoom & drag rotation handlers
  useEffect(() => {
    const svgEl = svgRef.current;
    if (!svgEl) return;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta = e.deltaY > 0 ? -0.15 : 0.15;
      setMapZoom(Math.max(0.5, Math.min(5, mapZoom + delta)));
    };

    let isDragging = false;
    let startAngle = 0;

    const getAngle = (e: MouseEvent) => {
      const rect = svgEl.getBoundingClientRect();
      const cx = rect.width / 2;
      const cy = rect.height / 2;
      const x = e.clientX - rect.left - cx;
      const y = e.clientY - rect.top - cy;
      return Math.atan2(y, x) * (180 / Math.PI);
    };

    const handleMouseDown = (e: MouseEvent) => {
      if (e.button !== 0) return;
      isDragging = true;
      startAngle = getAngle(e);
      svgEl.style.cursor = 'grabbing';
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      const currentAngle = getAngle(e);
      const delta = currentAngle - startAngle;
      rotateMap(delta);
      startAngle = currentAngle;
    };

    const handleMouseUp = () => {
      isDragging = false;
      svgEl.style.cursor = 'grab';
    };

    svgEl.addEventListener('wheel', handleWheel, { passive: false });
    svgEl.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      svgEl.removeEventListener('wheel', handleWheel);
      svgEl.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [mapZoom, setMapZoom, mapRotation, rotateMap]);

  return (
    <div ref={containerRef} className={styles.container}>
      {!sequence ? (
        <div className={styles.emptyState}>
          <p>Load a sequence to view the plasmid map</p>
        </div>
      ) : (
        <>
          <svg
            ref={svgRef}
            data-map-export
            width={width}
            height={height}
            className={styles.svg}
            style={{ transform: `scale(${mapZoom})`, transformOrigin: 'center' }}
          />
          <div className={styles.mapHeading}>
            <strong>Circular map</strong>
            <span>{sequence.sequence.length.toLocaleString()} bp · {sequence.features.length.toLocaleString()} features</span>
          </div>
          <div className={styles.mapLegend}>
            <span><i className={styles.featureKey} /> Features</span>
            <span><i className={styles.gcKey} /> GC content</span>
            <span><i className={styles.uniqueKey} /> Unique cut</span>
            <span><i className={styles.cutKey} /> Other cut</span>
          </div>
          <MapControls />
          {tooltipData && <MapTooltip data={tooltipData} x={tooltipX} y={tooltipY} />}
        </>
      )}
    </div>
  );
}

