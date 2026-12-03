import { formatMolecularWeight } from '../bio/molecularWeight';

export function formatBP(n: number): string {
  return `${n.toLocaleString('en-US')} bp`;
}

export function formatMDa(mw: number): string {
  return formatMolecularWeight(mw);
}

export function formatPercent(n: number, decimals: number = 1): string {
  return `${n.toFixed(decimals)}%`;
}

export function formatPosition(pos: number): string {
  return pos.toLocaleString('en-US');
}

export function formatRange(start: number, end: number): string {
  return `${start.toLocaleString('en-US')}..${end.toLocaleString('en-US')}`;
}

export function formatTemperature(temp: number): string {
  return `${temp.toFixed(1)}°C`;
}

export function formatDate(date: Date | string | number | undefined): string {
  if (!date) return '-';
  const d = date instanceof Date ? date : new Date(date);
  if (isNaN(d.getTime())) return '-';
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

export function generateId(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return Math.random().toString(36).substring(2, 15);
}
