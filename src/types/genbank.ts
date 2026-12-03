export interface GenbankLocus {
  name: string;
  length: number;
  moleculeType: string;
  topology: 'circular' | 'linear';
  division: string;
  date: string;
}

export interface LocationSegment {
  start: number;
  end: number;
  isComplement: boolean;
  isPartial5: boolean;
  isPartial3: boolean;
}

export interface GenbankFeature {
  key: string;
  location: LocationSegment[];
  isJoin: boolean;
  isComplement: boolean;
  qualifiers: Record<string, string[]>;
}

export interface GenbankRecord {
  locus: GenbankLocus;
  definition: string;
  accession: string;
  version: string;
  organism: string;
  features: GenbankFeature[];
  sequence: string;
  rawText: string;
}
