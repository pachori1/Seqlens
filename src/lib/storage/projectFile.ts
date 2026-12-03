import type { DNASequence } from '@/types/sequence';

export function exportProjectFile(sequence: DNASequence): string {
  return JSON.stringify({ format: 'seqlens', version: 1, document: sequence }, null, 2);
}

export function importProjectFile(text: string): DNASequence {
  const parsed: unknown = JSON.parse(text);
  if (!parsed || typeof parsed !== 'object') throw new Error('Invalid SeqLens project');
  const project = parsed as { format?: unknown; version?: unknown; document?: unknown };
  if (project.format !== 'seqlens' || project.version !== 1 || !project.document || typeof project.document !== 'object') throw new Error('Unsupported SeqLens project format');
  const document = project.document as DNASequence;
  if (typeof document.name !== 'string' || typeof document.sequence !== 'string' || !Array.isArray(document.features) || !['linear', 'circular'].includes(document.topology)) throw new Error('SeqLens project is missing required sequence data');
  if (!/^[ACGTRYKMSWBDHVN]*$/i.test(document.sequence)) throw new Error('SeqLens project contains invalid DNA bases');
  if (document.features.some((feature) => !feature || typeof feature.name !== 'string' || !Number.isInteger(feature.start) || !Number.isInteger(feature.end) || feature.start < 0 || feature.end < 0 || feature.start >= document.sequence.length || feature.end >= document.sequence.length || (feature.segments && (!Array.isArray(feature.segments) || feature.segments.some((segment) => !Number.isInteger(segment.start) || !Number.isInteger(segment.end) || segment.start < 0 || segment.end < segment.start || segment.end >= document.sequence.length))))) throw new Error('SeqLens project contains invalid feature coordinates');
  return { ...document, createdAt: new Date(document.createdAt), updatedAt: new Date(document.updatedAt), source: 'file' };
}
