import type { IncomingMessage, ServerResponse } from 'http';

export interface VercelRequest extends IncomingMessage {
  query: { [key: string]: string | string[] | undefined };
  cookies: { [key: string]: string };
  body: any;
}

export interface VercelResponse extends ServerResponse {
  send: (body: any) => VercelResponse;
  json: (jsonBody: any) => VercelResponse;
  status: (statusCode: number) => VercelResponse;
  redirect: (statusOrUrl: string | number, url?: string) => VercelResponse;
}

export function setCorsHeaders(res: VercelResponse): void {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
}

export interface AddgenePlasmidItem {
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
  tags: string[];
  file?: string;
}

const PLASMIDS_DATABASE: AddgenePlasmidItem[] = [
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
    tags: ['cloning', 'high-copy', 'blue-white', 'standard', 'pUC'],
    file: '/data/templates/pUC19.gb'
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
    tags: ['expression', 'bacterial', 'his-tag', 't7', 'kanamycin'],
    file: '/data/templates/pET-28a.gb'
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
    tags: ['mammalian', 'cmv', 'neomycin', 'g418', 'expression'],
    file: '/data/templates/pcDNA3.1.gb'
  },
  {
    id: 'pgex-4t-1',
    name: 'pGEX-4T-1',
    addgeneId: '27452',
    size: 4969,
    description: 'Glutathione S-transferase (GST) gene fusion vector for inducible high-level bacterial expression and purification under tac promoter control.',
    vectorType: 'GST-Fusion Expression',
    resistance: 'Ampicillin (100 µg/mL)',
    promoter: 'Ptac (tac)',
    expressionHost: 'E. coli',
    copyNumber: 'Medium (pBR322 origin)',
    tags: ['gst', 'fusion', 'tac-promoter', 'thrombin', 'bacterial'],
    file: '/data/templates/pGEX-4T-1.gb'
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
    copyNumber: 'Medium (15-20 per cell, amplifiable)',
    tags: ['classic', 'cloning', 'tetracycline', 'ampicillin', 'standard'],
    file: '/data/templates/pBR322.gb'
  },
  {
    id: 'pacyc184',
    name: 'pACYC184',
    addgeneId: '1098',
    size: 4245,
    description: 'Low-to-medium copy E. coli cloning vector carrying p15A origin (compatible with ColE1/pMB1) and dual chloramphenicol and tetracycline resistance.',
    vectorType: 'Low Copy Cloning / Dual Plasmid Systems',
    resistance: 'Chloramphenicol (34 µg/mL) & Tetracycline (12.5 µg/mL)',
    promoter: 'Native cat / tet promoters',
    expressionHost: 'E. coli',
    copyNumber: 'Low-Medium (10-15 per cell, p15A ori)',
    tags: ['p15a', 'chloramphenicol', 'tetracycline', 'compatible', 'low-copy'],
    file: '/data/templates/pACYC184.gb'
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
    tags: ['phagemid', 't3', 't7', 'f1-origin', 'blue-white', 'cloning'],
    file: '/data/templates/pBluescript.gb'
  }
];

/**
 * Addgene & popular plasmids search endpoint
 * GET /api/addgene/search?query=plasmid_name_or_id
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  setCorsHeaders(res);

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'GET') {
    return res.status(405).json({
      error: 'Method Not Allowed',
      message: 'Only GET and OPTIONS are allowed'
    });
  }

  const rawQuery = req.query.query || req.query.q || '';
  const query = Array.isArray(rawQuery) ? rawQuery[0] : rawQuery;

  try {
    if (!query || !query.trim()) {
      return res.status(200).json({
        query: '',
        count: PLASMIDS_DATABASE.length,
        results: PLASMIDS_DATABASE
      });
    }

    const trimmedQuery = query.trim();
    const cleanQuery = trimmedQuery.toLowerCase().replace(/[^a-z0-9]/g, '');
    const rawLower = trimmedQuery.toLowerCase();

    const results = PLASMIDS_DATABASE.filter((p) => {
      const name = p.name.toLowerCase().replace(/[^a-z0-9]/g, '');
      const id = p.id.toLowerCase().replace(/[^a-z0-9]/g, '');
      const desc = p.description.toLowerCase();
      const resText = p.resistance.toLowerCase();
      const addgene = p.addgeneId || '';
      const tags = p.tags.join(' ').toLowerCase();

      return (
        name.includes(cleanQuery) ||
        id.includes(cleanQuery) ||
        desc.includes(rawLower) ||
        resText.includes(rawLower) ||
        addgene.includes(trimmedQuery) ||
        tags.includes(rawLower)
      );
    });

    res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=1800');
    return res.status(200).json({
      query: trimmedQuery,
      count: results.length,
      results
    });
  } catch (err: any) {
    return res.status(500).json({
      error: 'Internal Server Error',
      message: err.message || 'Failed to search plasmids.'
    });
  }
}
