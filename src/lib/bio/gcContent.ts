import { GCDataPoint } from '@/types/sequence';

export function gcContent(seq: string): number {
  if (!seq) return 0;
  const s = seq.toUpperCase();
  let gc = 0;
  let total = 0;
  for (let i = 0; i < s.length; i++) {
    const char = s[i];
    if (char === 'G' || char === 'C' || char === 'A' || char === 'T' || char === 'U') {
      total++;
      if (char === 'G' || char === 'C') {
        gc++;
      }
    }
  }
  return total > 0 ? gc / total : 0;
}

export function gcContentPercent(seq: string): number {
  return gcContent(seq) * 100;
}

export function atContent(seq: string): number {
  if (!seq) return 0;
  return 1 - gcContent(seq);
}

export function gcContentSlidingWindow(seq: string, windowSize: number, stepSize?: number): GCDataPoint[] {
  const step = stepSize ?? Math.floor(windowSize / 2);
  const data: GCDataPoint[] = [];
  if (seq.length === 0 || windowSize <= 0 || step <= 0) return data;
  
  for (let i = 0; i <= seq.length - windowSize; i += step) {
    const windowSeq = seq.substring(i, i + windowSize);
    data.push({
      position: i + Math.floor(windowSize / 2),
      gc: gcContent(windowSeq)
    });
  }
  return data;
}

export function baseComposition(seq: string): { A: number, T: number, G: number, C: number, N: number, other: number } {
  const counts = { A: 0, T: 0, G: 0, C: 0, N: 0, other: 0 };
  const s = seq.toUpperCase().replace(/U/g, 'T');
  for (let i = 0; i < s.length; i++) {
    const char = s[i];
    if (char === 'A') counts.A++;
    else if (char === 'T') counts.T++;
    else if (char === 'G') counts.G++;
    else if (char === 'C') counts.C++;
    else if (char === 'N') counts.N++;
    else counts.other++;
  }
  return counts;
}

export function baseCompositionPercent(seq: string): { A: number, T: number, G: number, C: number } {
  const comp = baseComposition(seq);
  const total = comp.A + comp.T + comp.G + comp.C;
  if (total === 0) return { A: 0, T: 0, G: 0, C: 0 };
  return {
    A: (comp.A / total) * 100,
    T: (comp.T / total) * 100,
    G: (comp.G / total) * 100,
    C: (comp.C / total) * 100
  };
}
