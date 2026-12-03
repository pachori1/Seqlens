import { downloadBlobFile } from '@/lib/utils';
import { prepareSvgString } from './exportSvg';

/**
 * Exports a plasmid map SVGSVGElement as a high-resolution PNG image file.
 *
 * @param svgElement - The SVG element to render.
 * @param filename - Target filename.
 * @param scale - DPI scale factor (default 2 for high-res/Retina).
 * @param backgroundColor - Background fill color (default '#0D1117', or 'transparent').
 * @returns Promise that resolves once the file download is initiated.
 */
export function exportMapToPng(
  svgElement: SVGSVGElement,
  filename: string,
  scale: number = 2,
  backgroundColor: string = '#0D1117'
): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    try {
      const width = svgElement.clientWidth || parseFloat(svgElement.getAttribute('width') || '600') || 600;
      const height = svgElement.clientHeight || parseFloat(svgElement.getAttribute('height') || '600') || 600;

      const svgString = prepareSvgString(svgElement, backgroundColor);
      const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(svgBlob);

      const img = new Image();

      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(width * scale);
          canvas.height = Math.round(height * scale);

          const ctx = canvas.getContext('2d');
          if (!ctx) {
            URL.revokeObjectURL(url);
            reject(new Error('Could not acquire 2D canvas context'));
            return;
          }

          if (scale !== 1) {
            ctx.scale(scale, scale);
          }

          ctx.drawImage(img, 0, 0, width, height);

          canvas.toBlob((blob) => {
            URL.revokeObjectURL(url);
            if (!blob) {
              reject(new Error('Failed to convert canvas to PNG blob'));
              return;
            }

            const finalFilename = filename.endsWith('.png') ? filename : `${filename}.png`;
            downloadBlobFile(blob, finalFilename);
            resolve();
          }, 'image/png');
        } catch (canvasErr) {
          URL.revokeObjectURL(url);
          reject(canvasErr);
        }
      };

      img.onerror = (e) => {
        URL.revokeObjectURL(url);
        reject(new Error('Failed to load SVG into image for rendering: ' + String(e)));
      };

      img.src = url;
    } catch (err) {
      reject(err);
    }
  });
}
