import { downloadTextFile } from '@/lib/utils';

const CSS_VAR_MAP: Record<string, string> = {
  'var(--bg)': '#0D1117',
  'var(--bg2)': '#161B22',
  'var(--surface)': '#1C2128',
  'var(--surface2)': '#21262D',
  'var(--border)': 'rgba(255,255,255,0.09)',
  'var(--border2)': 'rgba(255,255,255,0.15)',
  'var(--text)': '#E6EDF3',
  'var(--text2)': '#8B949E',
  'var(--text3)': '#484F58',
  'var(--base-A)': '#FF6B6B',
  'var(--base-T)': '#4ECDC4',
  'var(--base-G)': '#45B7D1',
  'var(--base-C)': '#96CEB4',
  'var(--green)': '#39D353',
  'var(--blue)': '#58A6FF',
  'var(--purple)': '#BC8CFF',
  'var(--orange)': '#FFA657',
  'var(--red)': '#FF7B72',
  'var(--gold)': '#E3B341',
  'var(--teal)': '#4ECDC4',
  'var(--feature-cds)': '#39D353',
  'var(--feature-promoter)': '#58A6FF',
  'var(--feature-terminator)': '#FF7B72',
  'var(--feature-rep-origin)': '#BC8CFF',
  'var(--feature-resistance)': '#FFA657',
  'var(--feature-rbs)': '#4ECDC4',
  'var(--feature-primer)': '#E3B341',
  'var(--feature-tag)': '#96CEB4',
  'var(--feature-custom)': '#8B949E',
};

/**
 * Prepares and serializes an SVG element into a self-contained SVG XML string with styles resolved.
 *
 * @param svgElement - The SVGSVGElement to serialize.
 * @param backgroundColor - Optional background fill color (default '#0D1117').
 * @returns Self-contained SVG XML string.
 */
export function prepareSvgString(svgElement: SVGSVGElement, backgroundColor: string = '#0D1117'): string {
  const cloned = svgElement.cloneNode(true) as SVGSVGElement;

  // Reset any zoom transform on root element for standard view
  cloned.removeAttribute('style');

  const width = svgElement.clientWidth || parseFloat(svgElement.getAttribute('width') || '600') || 600;
  const height = svgElement.clientHeight || parseFloat(svgElement.getAttribute('height') || '600') || 600;

  cloned.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  cloned.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink');
  cloned.setAttribute('version', '1.1');
  cloned.setAttribute('width', `${width}`);
  cloned.setAttribute('height', `${height}`);
  cloned.setAttribute('viewBox', `0 0 ${width} ${height}`);

  // Insert background rect if background color is specified
  if (backgroundColor && backgroundColor !== 'transparent') {
    const bgRect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    bgRect.setAttribute('width', '100%');
    bgRect.setAttribute('height', '100%');
    bgRect.setAttribute('fill', backgroundColor);
    cloned.insertBefore(bgRect, cloned.firstChild);
  }

  // Inject embedded stylesheet
  const styleEl = document.createElementNS('http://www.w3.org/2000/svg', 'style');
  styleEl.textContent = `
    text {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }
  `;
  cloned.insertBefore(styleEl, cloned.firstChild);

  const serializer = new XMLSerializer();
  let svgStr = serializer.serializeToString(cloned);

  // Replace CSS variable references with solid color values for external SVG renderer compatibility
  for (const [varName, hexVal] of Object.entries(CSS_VAR_MAP)) {
    svgStr = svgStr.split(varName).join(hexVal);
  }

  return `<?xml version="1.0" encoding="UTF-8" standalone="no"?>\n${svgStr}`;
}

/**
 * Exports a plasmid map SVGSVGElement as a downloadable standalone SVG file.
 *
 * @param svgElement - The SVG element from the circular map.
 * @param filename - Target filename.
 * @param backgroundColor - Optional background color.
 */
export function exportMapToSvg(
  svgElement: SVGSVGElement,
  filename: string,
  backgroundColor: string = '#0D1117'
): void {
  const finalFilename = filename.endsWith('.svg') ? filename : `${filename}.svg`;
  const svgContent = prepareSvgString(svgElement, backgroundColor);
  downloadTextFile(svgContent, finalFilename, 'image/svg+xml;charset=utf-8');
}
