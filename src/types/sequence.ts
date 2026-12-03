export type FeatureType =
  | 'CDS'
  | 'gene'
  | 'repeat_region'
  | 'variation'
  | 'tRNA'
  | 'rRNA'
  | 'promoter'
  | 'terminator'
  | 'RBS'
  | 'rep_origin'
  | 'resistance'
  | 'tag'
  | 'primer_bind'
  | 'restriction_site'
  | 'misc_feature'
  | 'custom';

export interface Feature {
  id: string;
  name: string;
  type: FeatureType;
  start: number;
  end: number;
  strand: '+' | '-';
  color: string;
  notes: string;
  qualifiers: Record<string, string[]>;
  translation?: string;
  isPartial?: boolean;
  originalType?: string;
  segments?: Array<{ start: number; end: number; isPartial5?: boolean; isPartial3?: boolean }>;
}

export type SequenceSource = 'paste' | 'file' | 'addgene' | 'ncbi' | 'template';

export type Topology = 'circular' | 'linear';

export interface DNASequence {
  id: string;
  name: string;
  sequence: string;
  topology: Topology;
  features: Feature[];
  description: string;
  accession: string;
  source: SequenceSource;
  organism: string;
  createdAt: Date;
  updatedAt: Date;
  importWarnings?: string[];
}

export interface ValidationResult {
  isValid: boolean;
  cleanedSequence: string;
  originalLength: number;
  cleanedLength: number;
  invalidChars: string[];
  ambiguousBases: string[];
  detectedTopology: Topology;
  warnings: string[];
  errors: string[];
}

export interface ORF {
  id: string;
  start: number;
  end: number;
  strand: '+' | '-';
  frame: 0 | 1 | 2;
  length: number;
  proteinLength: number;
  proteinSequence: string;
  startCodon: string;
  stopCodon: string | null;
}

export interface GCDataPoint {
  position: number;
  gc: number;
}

export interface DigestFragment {
  size: number;
  start: number;
  end: number;
  sequence: string;
  enzymesUsed: string[];
}
