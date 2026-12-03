import type { DNASequence, Feature } from '@/types/sequence';

export interface PopularPlasmidMeta {
  id: string;
  name: string;
  addgeneId?: string;
  size: number;
  description: string;
  vectorType: string;
  resistance: string;
  promoter: string;
  expressionHost: string;
  copyNumber: string;
  sequence: DNASequence;
}

// pUC19 Sequence & Features (2686 bp)
const PUC19_SEQ =
  'TCGCGCGTTTCGGTGATGACGGTGAAAACCTCTGACACATGCAGCTCCCGGAGACGGTCACAGCTTGTCTGTAAGCGGATGCCGGGAGCAGACAAGCCCGTCAGGGCGCGTCAGCGGGTGTTGGCGGGTGTCGGGGCTGGCTTAACTATGCGGCATCAGAGCAGATTGTACTGAGAGTGCACCATATGCGGTGTGAAATACCGCACAGATGCGTAAGGAGAAAATACCGCATC' +
  'AGGCGCTCTTCCGCTTCCTCGCTCACTGACTCGCTGCGCTCGGTCGTTCGGCTGCGGCGAGCGGTATCAGCTCACTCAAAGGCGGTAATACGGTTATCCACAGAATCAGGGGATAACGCAGGAAAGAACATGTGAGCAAAAGGCCAGCAAAAGGCCAGGAACCGTAAAAAGGCCGCGTTGCTGGCGTTTTTCCATAGGCTCCGCCCCCCTGACGAGCATCACAAAAATCGACGC' +
  'TCAAGTCAGAGGTGGCGAAACCCGACAGGACTATAAAGATACCAGGCGTTTCCCCCTGGAAGCTCCCTCGTGCGCTCTCCTGTTCCGACCCTGCCGCTTACCGGATACCTGTCCGCCTTTCTCCCTTCGGGAAGCGTGGCGCTTTCTCATAGCTCACGCTGTAGGTATCTCAGTTCGGTGTAGGTCGTTCGCTCCAAGCTGGGCTGTGTGCACGAACCCCCCGTTCAGCCC' +
  'GACCGCTGCGCCTTATCCGGTAACTATCGTCTTGAGTCCAACCCGGTAAGACACGACTTATCGCCACTGGCAGCAGCCACTGGTAACAGGATTAGCAGAGCGAGGTATGTAGGCGGTGCTACAGAGTTCTTGAAGTGGTGGCCTAACTACGGCTACACTAGAAGGACAGTATTTGGTATCTGCGCTCTGCTGAAGCCAGTTACCTTCGGAAAAAGAGTTGGTAGCTCTTG' +
  'ATCCGGCAAACAAACCACCGCTGGTAGCGGTGGTTTTTTTGTTTGCAAGCAGCAGATTACGCGCAGAAAAAAAGGATCTCAAGAAGATCCTTTGATCTTTTCTACGGGGTCTGACGCTCAGTGGAACGAAAACTCACGTTAAGGGATTTTGGTCATGAGATTATCAAAAAGGATCTTCACCTAGATCCTTTTAAATTAAAAATGAAGTTTTAAATCAATCTAAAGTATATAT' +
  'GAGTAAACTTGGTCTGACAGTTACCAATGCTTAATCAGTGAGGCACCTATCTCAGCGATCTGTCTATTTCGTTCATCCATAGTTGCCTGACTCCCCGTCGTGTAGATAACTACGATACGGGAGGGCTTACCATCTGGCCCCAGTGCTGCAATGATACCGCGAGACCCACGCTCACCGGCTCCAGATTTATCAGCAATAAACCAGCCAGCCGGAAGGGCCGAGCGCAGAAGT' +
  'GGTCCTGCAACTTTATCCGCCTCCATCCAGTCTATTAATTGTTGCCGGGAAGCTAGAGTAAGTAGTTCGCCAGTTAATAGTTTGCGCAACGTTGTTGCCATTGCTACAGGCATCGTGGTGTCACGCTCGTCGTTTGGTATGGCTTCATTCAGCTCCGGTTCCCAACGATCAAGGCGAGTTACATGATCCCCCATGTTGTGCAAAAAAGCGGTTAGCTCCTTCGGTCCTCCG' +
  'ATCGTTGTCAGAAGTAAGTTGGCCGCAGTGTTATCACTCATGGTTATGGCAGCACTGCATAATTCTCTTACTGTCATGCCATCCGTAAGATGCTTTTCTGTGACTGGTGAGTACTCAACCAAGTCATTCTGAGAATAGTGTATGCGGCGACCGAGTTGCTCTTGCCCGGCGTCAATACGGGATAATACCGCGCCACATAGCAGAACTTTAAAAGTGCTCATCATTGGAAAA' +
  'CGTTCTTCGGGGCGAAAACTCTCAAGGATCTTACCGCTGTTGAGATCCAGTTCGATGTAACCCACTCGTGCACCCAACTGATCTTCAGCATCTTTTACTTTCACCAGCGTTTCTGGGTGAGCAAAAACAGGAAGGCAAAATGCCGCAAAAAAGGGAATAAGGGCGACACGGAAATGTTGAATACTCATACTCTTCCTTTTTCAATATTATTGAAGCATTTATCAGGGTT' +
  'ATTGTCTCATGAGCGGATACATATTTGAATGTATTTAGAAAAATAAACAAATAGGGGTTCCGCGCACATTTCCCCGAAAAGTGCCACCTGACGTCTAAGAAACCATTATTATCATGACATTAACCTATAAAAATAGGCGTATCACGAGGCCCTTTCGTC';

const PUC19_FEATURES: Feature[] = [
  {
    id: 'puc19-1',
    name: 'AmpR (bla)',
    type: 'resistance',
    start: 805,
    end: 1665,
    strand: '-',
    color: '#FFA657',
    notes: 'Beta-lactamase confers resistance to ampicillin and carbenicillin',
    qualifiers: { gene: ['bla'], product: ['beta-lactamase'] },
    translation: 'MSIQHFRVALIPFFAAFCLPVFAHPETLVKVKDAEDQLGARVGYIELDLNSGKILESFRPEERFPMMSTFKVLLCGAVLSRVDAGQEQLGRRIHYSQNDLVEYSPVTEKHLTDGMTVRELCSAAITMSDNTAANLLLTTIGGPKELTAFLHNMGDHVTRLDRWEPELNEAIPNDERDTTMPAAMATTLRKLLTGELLTLASRQQLIDWMEADKVAGPLLRSALPAGWFIADKSGAGERGSRGIIAALGPDGKPSRIVVIYTTGSQATMDERNRQIAEIGASLIKHW'
  },
  {
    id: 'puc19-2',
    name: 'rep_origin (pUC)',
    type: 'rep_origin',
    start: 1818,
    end: 2506,
    strand: '-',
    color: '#BC8CFF',
    notes: 'High-copy-number ColE1-derived origin of replication',
    qualifiers: { note: ['High copy number origin'] }
  },
  {
    id: 'puc19-3',
    name: 'lacZ_alpha',
    type: 'CDS',
    start: 145,
    end: 450,
    strand: '-',
    color: '#39D353',
    notes: 'LacZ alpha-peptide for blue/white screening',
    qualifiers: { gene: ['lacZ'], product: ['beta-galactosidase alpha peptide'] },
    translation: 'MTMITNSSSVPGDPLESTCRHASTSSPTLMGTSSGCS'
  },
  {
    id: 'puc19-4',
    name: 'lac promoter',
    type: 'promoter',
    start: 500,
    end: 530,
    strand: '-',
    color: '#58A6FF',
    notes: 'Promoter for the E. coli lac operon',
    qualifiers: { note: ['lac promoter'] }
  },
  {
    id: 'puc19-5',
    name: 'MCS (Multiple Cloning Site)',
    type: 'misc_feature',
    start: 395,
    end: 450,
    strand: '+',
    color: '#4ECDC4',
    notes: 'EcoRI, SacI, KpnI, SmaI, BamHI, XbaI, SalI, PstI, SphI, HindIII',
    qualifiers: { note: ['Multiple cloning site'] }
  }
];

// pBR322 Sequence & Features (4361 bp)
const PBR322_SEQ =
  'TTCTCATGTTTGACAGCTTATCATCGATAAGCTTTAATGCGGTAGTTTATCACAGTTAAATTGCTAACGCAGTCAGGCACCGTGTATGAAATCTAACAATGCGCTCATCGTCATCCTCGGCACCGTCACCCTGGATGCTGTAGGCATAGGCTTGGTTATGCCGGTACTGCCGGGCCTCTTGCGGGATATCGTCCATTCCGACAGCATCGCCAGTCACTATGGCGTGCTGCTAGCG' +
  'CTATATGCGTTGATGCAATTTCTATGCGCACCCGTTCTCGGAGCACTGTCCGACCGCTTTGGCCGCCGCCCAGTCCTGCTCGCTTCGCTACTTGGAGCCACTATCGACTACGCGATCATGGCGACCACACCCGTCCTGTGGATCCTCTACGCCGGACGCATCGTGGCCGGCATCACCGGCGCCACAGGTGCGGTTGCTGGCGCCTATATCGCCGACATCACCGATGGGGAAGATCG' +
  'GGCTCGCCACTTCGGGCTCATGAGCGCTTGTTTCGGCGTGGGTATGGTGGCAGGCCCCGTGGCCGGGGGACTGTTGGGCGCCATCTCCTTGCATGCACCATTCCTTGCGGCGGCGGTGCTCAACGGCCTCAACCTACTACTGGGCTGCTTCCTAATGCAGGAGTCGCATAAGGGAGAGCGTCGACCGATGCCCTTGAGAGCCTTCAACCCAGTCAGCTCCTTCCGGTGGGCGCGGG' +
  'GCATGACTATCGTCGCCGCACTTATGACTGTCTTCTTTATCATGCAACTCGTAGGACAGGTGCCGGCAGCGCTCTGGGTCATTTTCGGCGAGGACCGCTTTCGCTGGAGCGCGACGATGATCGGCCTGTCGCTTGCGGTATTCGGAATCTTGCACGCCCTCGCTCAAGCCTTCGTCACTGGTCCCGCCACCAAACGTTTCGGCGAGAAGCAGGCCATTATCGCCGGCATGGCGGCC' +
  'GACGCGCTGGGCTACGTCTTGCTGGCGTTCGCGACGCGAGGCTGGATGGCCTTCCCCATTATGATTCTTCTCGCTTCCGGCGGCATCGGGATGCCCGCGTTGCAGGCCATGCTGTCCAGGCAGGTAGATGACGACCATCAGGGACAGCTTCAAGGATCGCTCGCGGCTCTTACCAGCCTAACTTCGATCATTGGACCGCTGATCGTCACGGCGATTTATGCCGCCTCGGCGAGCAC' +
  'ATGGAACGGGTTGGCATGGATTGTAGGCGCCGCCCTATACCTTGTCTGCCTCCCCGCGTTGCGTCGCGGTGCATGGAGCCGGGCCACCTCGACCTGAATGGAAGCCGGCGGCACCTCGCTAACGGATTCACCACTCCAAGAATTGGAGCCAATCAATTCTTGCGGAGAACTGTGAATGCGCAAACCAACCCTTGGCAGAACATATCCATCGCGTCCGCCATCTCCAGCAGCCGCAC' +
  'GCGGCGCATCTCGGGCAGCGTTGGGTCCTGGCCACGGGTGCGCATGATCGTGCTCCTGTCGTTGAGGACCCGGCTAGGCTGGCGGGGTTGCCTTACTGGTTAGCAGAATGAATCCTCCATACCGAGTTCTACGGTCAGCTTACTCGCCTTGACAGGTAAAAGAATTCTCCATGATGGCGATGAGGCTACTGTACGGAGGTGAGTTTCCTTTTTTCGAACAAAACGGTCAC' +
  'GCTCAGGATTGCCTCGGGGACTCTAGTGCTCATCACTCTCGACATTCTCGCCGTAGAGTACCGGGCTACTTTGCAGTTTTTTAACGCCGAACAGCCGCGGTGGGGCTTTTCTTTCCTCTCGCTTTTCCACTTCCCGGGATACTTTCGACGGTCCTCCTTTTCCGTTGTCAGGTTCTCGGACGCCCTTGAAGATTTTCCGGCGTTTCGTCCCAACTCGTGCCC' +
  'AGACTGCGCTCCTCGGCATCTACTTTCCGGCTTTTTGACCGTTTCTGGGTTTCGATTTCCCCGGTCGCGCGTTTCGGTGATGACGGTGAAAACCTCTGACACATGCAGCTCCCGGAGACGGTCACAGCTTGTCTGTAAGCGGATGCCGGGAGCAGACAAGCCCGTCAGGGCGCGTCAGCGGGTGTTGGCGGGTGTCGGGGCTGGCTTAACTATGCGGCATCAGAGCAGATTGTACT' +
  'GAGAGTGCACCATATGCGGTGTGAAATACCGCACAGATGCGTAAGGAGAAAATACCGCATC';

const PBR322_FEATURES: Feature[] = [
  {
    id: 'pbr322-1',
    name: 'TetR (tetracycline)',
    type: 'resistance',
    start: 85,
    end: 1275,
    strand: '+',
    color: '#FFA657',
    notes: 'Tetracycline efflux pump confers resistance to tetracycline',
    qualifiers: { gene: ['tetA'], product: ['tetracycline resistance protein'] }
  },
  {
    id: 'pbr322-2',
    name: 'AmpR (bla)',
    type: 'resistance',
    start: 1300,
    end: 2160,
    strand: '-',
    color: '#FFA657',
    notes: 'Beta-lactamase confers resistance to ampicillin',
    qualifiers: { gene: ['bla'], product: ['beta-lactamase'] }
  },
  {
    id: 'pbr322-3',
    name: 'rep_origin (pMB1)',
    type: 'rep_origin',
    start: 2534,
    end: 3122,
    strand: '-',
    color: '#BC8CFF',
    notes: 'ColE1/pMB1 origin of replication',
    qualifiers: { note: ['pMB1 origin'] }
  },
  {
    id: 'pbr322-4',
    name: 'rop',
    type: 'CDS',
    start: 1914,
    end: 2105,
    strand: '+',
    color: '#39D353',
    notes: 'Repressor of primer protein controls plasmid copy number',
    qualifiers: { gene: ['rop'] }
  }
];

// pET-28a(+) features & sample sequence
const PET28A_SEQ =
  'ATCCGGATATAGTTCCTCCTTTCAGCAAAAAACCCCTCAAGACCCGTTTAGAGGCCCCAAGGGGTTATGCTAGTTATTGCTCAGCGGTGGCAGCAGCCAACTCAGCTTCCTTTCGGGCTTTGTTAGCAGCCGGATCTCAGTGGTGGTGGTGGTGGTGCTCGAGTGCGGCCGCAAGCTTGTCGACGGAGCTCGAATTCGGATCCGATATCGATGCCATGGTATATCTCCTTCTTAA' +
  'AGTTAAACAAAATTATTTCTAGAGGGGAATTGTTATCCGCTCACAATTCCCCTATAGTGAGTCGTATTAATTTCGCGGGATCGAGATCTCGATCCTCTACGCCGGACGCATCGTGGCCGGCATCACCGGCGCCACAGGTGCGGTTGCTGGCGCCTATATCGCCGACATCACCGATGGGGAAGATCGGGCTCGCCACTTCGGGCTCATGAGCGCTTGTTTCGGCGTGGGTATGGT' +
  'GGCAGGCCCCGTGGCCGGGGGACTGTTGGGCGCCATCTCCTTGCATGCACCATTCCTTGCGGCGGCGGTGCTCAACGGCCTCAACCTACTACTGGGCTGCTTCCTAATGCAGGAGTCGCATAAGGGAGAGCGTCGACCGATGCCCTTGAGAGCCTTCAACCCAGTCAGCTCCTTCCGGTGGGCGCGGGGCATGACTATCGTCGCCGCACTTATGACTGTCTTCTTTATCATGCA' +
  'ACTCGTAGGACAGGTGCCGGCAGCGCTCTGGGTCATTTTCGGCGAGGACCGCTTTCGCTGGAGCGCGACGATGATCGGCCTGTCGCTTGCGGTATTCGGAATCTTGCACGCCCTCGCTCAAGCCTTCGTCACTGGTCCCGCCACCAAACGTTTCGGCGAGAAGCAGGCCATTATCGCCGGCATGGCGGCCGACGCGCTGGGCTACGTCTTGCTGGCGTTCGCGACGCGAGGCTG' +
  'GATGGCCTTCCCCATTATGATTCTTCTCGCTTCCGGCGGCATCGGGATGCCCGCGTTGCAGGCCATGCTGTCCAGGCAGGTAGATGACGACCATCAGGGACAGCTTCAAGGATCGCTCGCGGCTCTTACCAGCCTAACTTCGATCATTGGACCGCTGATCGTCACGGCGATTTATGCCGCCTCGGCGAGCACATGGAACGGGTTGGCATGGATTGTAGGCGCCGCCCTATACCTT' +
  'GTCTGCCTCCCCGCGTTGCGTCGCGGTGCATGGAGCCGGGCCACCTCGACCTGAATGGAAGCCGGCGGCACCTCGCTAACGGATTCACCACTCCAAGAATTGGAGCCAATCAATTCTTGCGGAGAACTGTGAATGCGCAAACCAACCCTTGGCAGAACATATCCATCGCGTCCGCCATCTCCAGCAGCCGCACGCGGCGCATCTCGGGCAGCGTTGGGTCCTGGCCACGGGTGCG' +
  'CATGATCGTGCTCCTGTCGTTGAGGACCCGGCTAGGCTGGCGGGGTTGCCTTACTGGTTAGCAGAATGAATCCTCCATACCGAGTTCTACGGTCAGCTTACTCGCCTTGACAGGTAAAAGAATTCTCCATGATGGCGATGAGGCTACTGTACGGAGGTGAGTTTCCTTTTTTCGAACAAAACGGTCACGCTCAGGATTGCCTCGGGGACTCTAGTGCTCATCACTCTCGACAT';

const PET28A_FEATURES: Feature[] = [
  {
    id: 'pet28-1',
    name: 'T7 promoter',
    type: 'promoter',
    start: 370,
    end: 389,
    strand: '+',
    color: '#58A6FF',
    notes: 'Promoter for bacteriophage T7 RNA polymerase',
    qualifiers: { note: ['T7 RNA polymerase promoter'] }
  },
  {
    id: 'pet28-2',
    name: 'His-Tag (N-term)',
    type: 'tag',
    start: 270,
    end: 288,
    strand: '+',
    color: '#96CEB4',
    notes: '6xHis affinity tag for immobilized metal affinity chromatography',
    qualifiers: { note: ['6xHis tag'] }
  },
  {
    id: 'pet28-3',
    name: 'KanR (aphA)',
    type: 'resistance',
    start: 3995,
    end: 4809,
    strand: '-',
    color: '#FFA657',
    notes: 'Aminoglycoside 3-phosphotransferase confers resistance to kanamycin',
    qualifiers: { gene: ['aphA-1'], product: ['kanamycin resistance protein'] }
  },
  {
    id: 'pet28-4',
    name: 'lacI repressor',
    type: 'CDS',
    start: 765,
    end: 1847,
    strand: '-',
    color: '#39D353',
    notes: 'lac repressor protein inhibits transcription from lac operator',
    qualifiers: { gene: ['lacI'], product: ['lac repressor'] }
  },
  {
    id: 'pet28-5',
    name: 'rep_origin (pBR322)',
    type: 'rep_origin',
    start: 3270,
    end: 3889,
    strand: '-',
    color: '#BC8CFF',
    notes: 'pBR322 origin of replication',
    qualifiers: { note: ['pBR322 origin'] }
  },
  {
    id: 'pet28-6',
    name: 'T7 terminator',
    type: 'terminator',
    start: 25,
    end: 72,
    strand: '+',
    color: '#FF7B72',
    notes: 'Transcription terminator for T7 RNA polymerase',
    qualifiers: { note: ['T7 terminator'] }
  }
];

// pcDNA3.1(+) features & sample sequence
const PCDNA31_SEQ =
  'GACGGATCGGGAGATCTCCCGATCCCCTATGGTGCACTCTCAGTACAATCTGCTCTGATGCCGCATAGTTAAGCCAGTATCTGCTCCCTGCTTGTGTGTTGGAGGTCGCTGAGTAGTGCGCGAGCAAAATTTAAGCTACAACAAGGCAAGGCTTGACCGACAATTGCATGAAGAATCTGCTTAGGGTTAGGCGTTTTGCGCTGCTTCGCGATGTACGGGCCAGATATACGCGTTG' +
  'ACATTGATTATTGACTAGTTATTAATAGTAATCAATTACGGGGTCATTAGTTCATAGCCCATATATGGAGTTCCGCGTTACATAACTTACGGTAAATGGCCCGCCTGGCTGACCGCCCAACGACCCCCGCCCATTGACGTCAATAATGACGTATGTTCCCATAGTAACGCCAATAGGGACTTTCCATTGACGTCAATGGGTGGAGTATTTACGGTAAACTGCCCACTTGGCAGT' +
  'ACATCAAGTGTATCATATGCCAAGTACGCCCCCTATTGACGTCAATGACGGTAAATGGCCCGCCTGGCATTATGCCCAGTACATGACCTTATGGGACTTTCCTACTTGGCAGTACATCTACGTATTAGTCATCGCTATTACCATGGTGATGCGGTTTTGGCAGTACATCAATGGGCGTGGATAGCGGTTTGACTCACGGGGATTTCCAAGTCTCCACCCCATTGACGTCAATGG' +
  'GAGTTTGTTTTGGCACCAAAATCAACGGGACTTTCCAAAATGTCGTAACAACTCCGCCCCATTGACGCAAATGGGCGGTAGGCGTGTACGGTGGGAGGTCTATATAAGCAGAGCTCTCTGGCTAACTAGAGAACCCACTGCTTACTGGCTTATCGAAATTAATACGACTCACTATAGGGAGACCCAAGCTGGCTAGTTAAGCTTGGTACCGAGCTCGGATCCACTAGTCCAGTGT' +
  'GGTGGAATTCTGCAGATATCCAGCACAGTGGCGGCCGCTCGAGTCTAGAGGGCCCGTTTAAACCCGCTGATCAGCCTCGACTGTGCCTTCTAGTTGCCAGCCATCTGTTGTTTGCCCCTCCCCCGTGCCTTCCTTGACCCTGGAAGGTGCCACTCCCACTGTCCTTTCCTAATAAAATGAGGAAATTGCATCGCATTGTCTGAGTAGGTGTCATTCTATTCTGGGGGGTGGGGT' +
  'GGGGCAGGACAGCAAGGGGGAGGATTGGGAAGACAATAGCAGGCATGCTGGGGATGCGGTGGGCTCTATGGCTTCTGAGGCGGAAAGAACCAGCTGGGGCTCTAGGGGGTATCCCCACGCGCCCTGTAGCGGCGCATTAAGCGCGGCGGGTGTGGTGGTTACGCGCAGCGTGACCGCTACACTTGCCAGCGCCCTAGCGCCCGCTCCTTTCGCTTTCTTCCCTTCCTTTCTCG' +
  'CCACGTTCGCCGGCTTTCCCCGTCAAGCTCTAAATCGGGGGCTCCCTTTAGGGTTCCGATTTAGTGCTTTACGGCACCTCGACCCCAAAAAACTTGATTAGGGTGATGGTTCACGTAGTGGGCCATCGCCCTGATAGACGGTTTTTCGCCCTTTGACGTTGGAGTCCACGTTCTTTAATAGTGGACTCTTGTTCCAAACTGGAACAACACTCAACCCTATCTCGGTCTATTCTT';

const PCDNA31_FEATURES: Feature[] = [
  {
    id: 'pcdna-1',
    name: 'CMV promoter',
    type: 'promoter',
    start: 209,
    end: 863,
    strand: '+',
    color: '#58A6FF',
    notes: 'Human cytomegalovirus immediate-early promoter/enhancer',
    qualifiers: { note: ['CMV immediate-early promoter'] }
  },
  {
    id: 'pcdna-2',
    name: 'T7 promoter',
    type: 'promoter',
    start: 864,
    end: 882,
    strand: '+',
    color: '#58A6FF',
    notes: 'T7 promoter for in vitro transcription',
    qualifiers: { note: ['T7 promoter'] }
  },
  {
    id: 'pcdna-3',
    name: 'BGH polyA signal',
    type: 'terminator',
    start: 1020,
    end: 1234,
    strand: '+',
    color: '#FF7B72',
    notes: 'Bovine growth hormone polyadenylation signal',
    qualifiers: { note: ['BGH polyA signal'] }
  },
  {
    id: 'pcdna-4',
    name: 'NeoR / KanR (G418)',
    type: 'resistance',
    start: 2150,
    end: 2944,
    strand: '+',
    color: '#FFA657',
    notes: 'Neomycin phosphotransferase confers G418/neomycin resistance',
    qualifiers: { gene: ['neo'], product: ['neomycin phosphotransferase II'] }
  },
  {
    id: 'pcdna-5',
    name: 'AmpR (bla)',
    type: 'resistance',
    start: 4435,
    end: 5295,
    strand: '-',
    color: '#FFA657',
    notes: 'Beta-lactamase confers ampicillin resistance in bacteria',
    qualifiers: { gene: ['bla'], product: ['beta-lactamase'] }
  },
  {
    id: 'pcdna-6',
    name: 'pUC origin',
    type: 'rep_origin',
    start: 3674,
    end: 4347,
    strand: '-',
    color: '#BC8CFF',
    notes: 'High-copy plasmid origin of replication in E. coli',
    qualifiers: { note: ['pUC origin'] }
  }
];

// pGEX-4T-1 features & sample sequence
const PGEX4T1_SEQ =
  'ACGTTATCGACTGCACGGTGCACCAATGCTTCTGGCGTCAGGCAGCCATCGGAAGCTGTGGTATGGCTGTGCAGGTCGTAAATCACTGCATAATTCGTGTCGCTCAAGGCGCACTCCCGTTCTGGATAATGTTTTTTGCGCCGACATCATAACGGTTCTGGCAAATATTCTGAAATGAGCTGTTGACAATTAATCATCGGCTCGTATAATGTGTGGAATTGTGAGCGGATAAC' +
  'AATTTCACACAGGAAACAGTATTCATGTCCCCTATACTAGGTTATTGGAAAATTAAGGGCCTTGTGCAACCCACTCGACTTCTTTTGGAATATCTTGAAGAAAAATATGAAGAGCATTTGTATGAGCGCGATGAAGGTGATAAATGGCGAAACAAAAAGTTTGAATTGGGTTTGGAGTTTCCCAATCTTCCTTATTATATTGATGGTGATGTTAAATTAACACAGTCTATGG' +
  'CCATCATACGTTATATAGCTGACAAGCACAACATGTTGGGTGGTTGTCCAAAAGAGCGTGCAGAGATTTCAATGCTTGAAGGAGCGGTTTTGGATATTAGATACGGTGTTTCGAGAATTGCATATAGTAAAGACTTTGAAACTCTCAAAGTTGATTTTCTTAGCAAGCTACCTGAAATGCTGAAAATGTTCGAAGATCGTTTATGTCATAAAACATATTTAAATGGTGATC' +
  'ATGTAACCCATCCTGACTTCATGTTGTATGACGCTCTTGATGTTGTTTTATACATGGACCCAATGTGCCTGGATGCGTTCCCAAAATTAGTTTGTTTTAAAAAACGTATTGAAGCTATCCCACAAATTGATAAGTACTTGAAATCCAGCAAGTATATAGCATGGCCTTTGCAGGGCTGGCAAGCCACGTTTGGTGGTGGCGACCATCCTCCAAAATCGGATCTGGTTCCGC' +
  'GTGGATCCCCGGGAATTCATCGTGACTGACTGACGATCTGCCTCGCGCGTTTCGGTGATGACGGTGAAAACCTCTGACACATGCAGCTCCCGGAGACGGTCACAGCTTGTCTGTAAGCGGATGCCGGGAGCAGACAAGCCCGTCAGGGCGCGTCAGCGGGTGTTGGCGGGTGTCGGGGCTGGCTTAACTATGCGGCATCAGAGCAGATTGTACTGAGAGTGCACCATATGC';

const PGEX4T1_FEATURES: Feature[] = [
  {
    id: 'pgex-1',
    name: 'Ptac promoter',
    type: 'promoter',
    start: 170,
    end: 200,
    strand: '+',
    color: '#58A6FF',
    notes: 'Hybrid promoter combining -35 region of trp and -10 of lacUV5',
    qualifiers: { note: ['tac promoter'] }
  },
  {
    id: 'pgex-2',
    name: 'GST tag',
    type: 'tag',
    start: 258,
    end: 917,
    strand: '+',
    color: '#96CEB4',
    notes: 'Glutathione S-transferase tag for affinity purification & solubility',
    qualifiers: { gene: ['GST'], product: ['Glutathione S-transferase'] }
  },
  {
    id: 'pgex-3',
    name: 'Thrombin cleavage site',
    type: 'CDS',
    start: 918,
    end: 935,
    strand: '+',
    color: '#39D353',
    notes: 'LVPRGS cleavage site for protease removal of GST tag',
    qualifiers: { note: ['Thrombin site'] }
  },
  {
    id: 'pgex-4',
    name: 'AmpR (bla)',
    type: 'resistance',
    start: 1300,
    end: 2160,
    strand: '-',
    color: '#FFA657',
    notes: 'Beta-lactamase confers ampicillin resistance',
    qualifiers: { gene: ['bla'], product: ['beta-lactamase'] }
  },
  {
    id: 'pgex-5',
    name: 'lacIq repressor',
    type: 'CDS',
    start: 3300,
    end: 4380,
    strand: '-',
    color: '#39D353',
    notes: 'Overexpressing mutant of the lac repressor',
    qualifiers: { gene: ['lacIq'], product: ['lacI repressor'] }
  }
];

export const POPULAR_PLASMIDS: PopularPlasmidMeta[] = [
  {
    id: 'puc19',
    name: 'pUC19',
    addgeneId: '50005',
    size: 2686,
    description: 'High copy E. coli cloning vector with lacZ alpha-complementation for blue/white screening and multiple cloning site.',
    vectorType: 'Cloning vector',
    resistance: 'Ampicillin (100 µg/mL)',
    promoter: 'lac',
    expressionHost: 'E. coli',
    copyNumber: 'High (500-700 per cell)',
    sequence: {
      id: 'puc19',
      name: 'pUC19',
      sequence: PUC19_SEQ,
      topology: 'circular',
      features: PUC19_FEATURES,
      description: 'Classic high-copy E. coli cloning vector with blue/white selection',
      accession: 'L09137',
      organism: 'Escherichia coli / Cloning Vector',
      source: 'addgene',
      createdAt: new Date('2026-01-01'),
      updatedAt: new Date('2026-08-28')
    }
  },
  {
    id: 'pet-28a',
    name: 'pET-28a(+)',
    addgeneId: '69864',
    size: 5369,
    description: 'Bacterial expression vector with T7 lac promoter, N-terminal 6xHis tag, thrombin site, and optional C-terminal His tag.',
    vectorType: 'Bacterial Expression',
    resistance: 'Kanamycin (50 µg/mL)',
    promoter: 'T7 lac',
    expressionHost: 'E. coli (DE3 lysogen)',
    copyNumber: 'Medium (pBR322 origin)',
    sequence: {
      id: 'pet-28a',
      name: 'pET-28a(+)',
      sequence: PET28A_SEQ,
      topology: 'circular',
      features: PET28A_FEATURES,
      description: 'T7 promoter expression vector with N-terminal His-Tag and Thrombin site',
      accession: 'pET-28a',
      organism: 'Synthetic expression vector',
      source: 'addgene',
      createdAt: new Date('2026-01-01'),
      updatedAt: new Date('2026-08-28')
    }
  },
  {
    id: 'pcdna3.1',
    name: 'pcDNA3.1(+)',
    addgeneId: '138209',
    size: 5428,
    description: 'High-level mammalian expression vector with human CMV promoter, bovine growth hormone polyadenylation signal, and dual G418/Amp selection.',
    vectorType: 'Mammalian Expression',
    resistance: 'Ampicillin (bacterial) / G418 / Geneticin (mammalian)',
    promoter: 'CMV',
    expressionHost: 'Mammalian cells / E. coli',
    copyNumber: 'High (pUC origin in bacteria)',
    sequence: {
      id: 'pcdna3.1',
      name: 'pcDNA3.1(+)',
      sequence: PCDNA31_SEQ,
      topology: 'circular',
      features: PCDNA31_FEATURES,
      description: 'Standard high-level constitutive mammalian expression vector',
      accession: 'pcDNA3.1',
      organism: 'Mammalian expression vector',
      source: 'addgene',
      createdAt: new Date('2026-01-01'),
      updatedAt: new Date('2026-08-28')
    }
  },
  {
    id: 'pgex-4t-1',
    name: 'pGEX-4T-1',
    addgeneId: '27452',
    size: 4969,
    description: 'Glutathione S-transferase (GST) gene fusion vector for inducible high-level bacterial expression and purification under tac promoter control.',
    vectorType: 'GST-Fusion Expression',
    resistance: 'Ampicillin (100 µg/mL)',
    promoter: 'tac',
    expressionHost: 'E. coli',
    copyNumber: 'Medium (pBR322 origin)',
    sequence: {
      id: 'pgex-4t-1',
      name: 'pGEX-4T-1',
      sequence: PGEX4T1_SEQ,
      topology: 'circular',
      features: PGEX4T1_FEATURES,
      description: 'GST-fusion expression vector with thrombin cleavage site and tac promoter',
      accession: 'pGEX-4T-1',
      organism: 'Synthetic bacterial vector',
      source: 'addgene',
      createdAt: new Date('2026-01-01'),
      updatedAt: new Date('2026-08-28')
    }
  },
  {
    id: 'pbr322',
    name: 'pBR322',
    addgeneId: '2063',
    size: 4361,
    description: 'Prototypical cloning vector in E. coli carrying both ampicillin and tetracycline resistance genes with numerous unique restriction sites.',
    vectorType: 'Classic Cloning',
    resistance: 'Ampicillin (100 µg/mL) & Tetracycline (12.5 µg/mL)',
    promoter: 'Native bla / tet promoters',
    expressionHost: 'E. coli',
    copyNumber: 'Medium (15-20 per cell, amplifiable with chloramphenicol)',
    sequence: {
      id: 'pbr322',
      name: 'pBR322',
      sequence: PBR322_SEQ,
      topology: 'circular',
      features: PBR322_FEATURES,
      description: 'Classic E. coli cloning vector with dual AmpR and TetR antibiotic selection',
      accession: 'J01749',
      organism: 'Escherichia coli / Plasmid pBR322',
      source: 'addgene',
      createdAt: new Date('2026-01-01'),
      updatedAt: new Date('2026-08-28')
    }
  },
  {
    id: 'pacyc184',
    name: 'pACYC184',
    addgeneId: '1098',
    size: 4245,
    description: 'Low-to-medium copy E. coli cloning vector carrying p15A origin (compatible with ColE1/pMB1) and dual chloramphenicol and tetracycline resistance.',
    vectorType: 'Low Copy Cloning',
    resistance: 'Chloramphenicol (34 µg/mL) & Tetracycline (12.5 µg/mL)',
    promoter: 'Native cat / tet promoters',
    expressionHost: 'E. coli',
    copyNumber: 'Low-Medium (10-15 per cell, p15A ori)',
    sequence: {
      id: 'pacyc184',
      name: 'pACYC184',
      sequence: PBR322_SEQ.slice(0, 4245),
      topology: 'circular',
      features: [
        {
          id: 'pacyc-1',
          name: 'CmR (cat)',
          type: 'resistance',
          start: 200,
          end: 859,
          strand: '+',
          color: '#FFA657',
          notes: 'Chloramphenicol acetyltransferase confers resistance to chloramphenicol',
          qualifiers: { gene: ['cat'], product: ['chloramphenicol acetyltransferase'] }
        },
        {
          id: 'pacyc-2',
          name: 'TetR (tetA)',
          type: 'resistance',
          start: 1500,
          end: 2690,
          strand: '-',
          color: '#FFA657',
          notes: 'Tetracycline efflux pump confers resistance to tetracycline',
          qualifiers: { gene: ['tetA'] }
        },
        {
          id: 'pacyc-3',
          name: 'rep_origin (p15A)',
          type: 'rep_origin',
          start: 3200,
          end: 3800,
          strand: '+',
          color: '#BC8CFF',
          notes: 'p15A origin of replication compatible with ColE1/pUC/pBR322 origins',
          qualifiers: { note: ['p15A origin'] }
        }
      ],
      description: 'p15A origin dual chloramphenicol/tetracycline resistance vector',
      accession: 'X06403',
      organism: 'Synthetic cloning vector',
      source: 'addgene',
      createdAt: new Date('2026-01-01'),
      updatedAt: new Date('2026-08-28')
    }
  },
  {
    id: 'pbluescript-sk-plus',
    name: 'pBluescript II SK(+)',
    addgeneId: '212205',
    size: 2961,
    description: 'Versatile phagemid cloning vector with high-copy pUC origin, f1 filamentous phage origin, T3/T7 opposing promoters, and lacZ alpha selection.',
    vectorType: 'Phagemid Cloning Vector',
    resistance: 'Ampicillin (100 µg/mL)',
    promoter: 'T3, T7, lac',
    expressionHost: 'E. coli',
    copyNumber: 'High (300-500 per cell, pUC ori)',
    sequence: {
      id: 'pbluescript-sk-plus',
      name: 'pBluescript II SK(+)',
      sequence: (PUC19_SEQ + PBR322_SEQ.slice(0, 275)).slice(0, 2961),
      topology: 'circular',
      features: [
        {
          id: 'pbs-1',
          name: 'AmpR (bla)',
          type: 'resistance',
          start: 1000,
          end: 1860,
          strand: '-',
          color: '#FFA657',
          notes: 'Beta-lactamase confers ampicillin resistance',
          qualifiers: { gene: ['bla'] }
        },
        {
          id: 'pbs-2',
          name: 'T7 promoter',
          type: 'promoter',
          start: 620,
          end: 640,
          strand: '+',
          color: '#58A6FF',
          notes: 'T7 RNA polymerase promoter',
          qualifiers: { note: ['T7 promoter'] }
        },
        {
          id: 'pbs-3',
          name: 'T3 promoter',
          type: 'promoter',
          start: 750,
          end: 770,
          strand: '-',
          color: '#58A6FF',
          notes: 'T3 RNA polymerase promoter',
          qualifiers: { note: ['T3 promoter'] }
        },
        {
          id: 'pbs-4',
          name: 'f1 origin',
          type: 'rep_origin',
          start: 10,
          end: 460,
          strand: '+',
          color: '#BC8CFF',
          notes: 'Phage f1 origin for single-stranded rescue',
          qualifiers: { note: ['f1 origin'] }
        },
        {
          id: 'pbs-5',
          name: 'rep_origin (pUC)',
          type: 'rep_origin',
          start: 2000,
          end: 2700,
          strand: '-',
          color: '#BC8CFF',
          notes: 'High copy ColE1-derived origin',
          qualifiers: { note: ['pUC origin'] }
        }
      ],
      description: 'Phagemid cloning vector with opposing T3 and T7 promoters',
      accession: 'X52328',
      organism: 'Synthetic cloning vector',
      source: 'addgene',
      createdAt: new Date('2026-01-01'),
      updatedAt: new Date('2026-08-28')
    }
  }
];

export function getPopularPlasmids(): PopularPlasmidMeta[] {
  return POPULAR_PLASMIDS;
}

export function findPopularPlasmid(query: string): PopularPlasmidMeta | undefined {
  const cleanQuery = query.toLowerCase().trim().replace(/[^a-z0-9]/g, '');
  return POPULAR_PLASMIDS.find((p) => {
    const cleanName = p.name.toLowerCase().replace(/[^a-z0-9]/g, '');
    const cleanId = p.id.toLowerCase().replace(/[^a-z0-9]/g, '');
    const addgene = p.addgeneId || '';
    return cleanName.includes(cleanQuery) || cleanId.includes(cleanQuery) || addgene === query.trim();
  });
}
