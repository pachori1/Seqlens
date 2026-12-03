export interface Primer {
  id: string;
  name: string;
  sequence: string;
  direction: 'forward' | 'reverse';
  targetStart: number;
  targetEnd: number;
  tmWallace: number;
  tmNearestNeighbor: number;
  gcContent: number;
  length: number;
  notes: string;
  createdAt: Date;
}

export interface PrimerPair {
  id: string;
  forward: Primer;
  reverse: Primer;
  productSize: number;
  annealingTemp: number;
  score: number;
}

export interface PrimerQualityCheck {
  gcContentOk: boolean;
  gcClampOk: boolean;
  noLongRuns: boolean;
  noHairpin: boolean;
  noSelfDimer: boolean;
  noPrimerDimer: boolean;
  score: number;
}
