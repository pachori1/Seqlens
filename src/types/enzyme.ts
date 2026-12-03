export type OverhangType = '5prime' | '3prime' | 'blunt';

export interface RestrictionEnzyme {
  name: string;
  recognitionSeq: string;
  cutTop: number;
  cutBottom: number;
  overhangType: OverhangType;
  overhangSeq: string;
  overhangLength: number;
  isCommon: boolean;
  suppliers: string[];
  isoschizomers?: string[];
  isCommerciallyAvailable: boolean;
  recognitionLength: number;
}

export interface CutSite {
  enzyme: RestrictionEnzyme;
  position: number;
  topCut: number;
  bottomCut: number;
  overhang5: string;
  overhang3: string;
  strand?: '+' | '-';
}

export type EnzymeFilterPreset =
  | 'all'
  | 'common'
  | 'six-cutters'
  | 'four-cutters'
  | 'blunt'
  | 'single-cutters'
  | 'commercial';

export interface RestrictionAnalysisResult {
  cutSitesByEnzyme: Map<string, CutSite[]>;
  totalUniqueSites: number;
  singleCutterNames: string[];
  noCutterNames: string[];
}
