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

/**
 * NCBI Entrez e-utilities proxy endpoint
 * GET /api/ncbi/fetch?id=accession_or_gi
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

  const rawId = req.query.id || req.query.accession || req.query.acc;
  const id = Array.isArray(rawId) ? rawId[0] : rawId;

  if (!id || typeof id !== 'string' || !id.trim()) {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'Missing required query parameter "id" (e.g. ?id=L09137 or ?id=NM_000546)'
    });
  }

  const sanitizedId = id.trim();
  const url = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=nuccore&id=${encodeURIComponent(
    sanitizedId
  )}&rettype=gbwithparts&retmode=text`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 15000);

  try {
    const upstreamRes = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'SeqLens-Web/0.1.0 (https://seqlens.app)'
      }
    });

    clearTimeout(timeoutId);

    if (!upstreamRes.ok) {
      return res.status(upstreamRes.status).json({
        error: 'NCBI Upstream Error',
        message: `NCBI e-utilities returned HTTP ${upstreamRes.status}: ${upstreamRes.statusText}`
      });
    }

    const text = await upstreamRes.text();

    if (!text || text.includes('Error:') || text.includes('Cannot process ID') || text.includes('Empty result')) {
      return res.status(404).json({
        error: 'Not Found',
        message: `No nucleotide record found in NCBI Nuccore for accession "${sanitizedId}".`
      });
    }

    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 's-maxage=86400, stale-while-revalidate=43200');
    return res.status(200).send(text);
  } catch (err: any) {
    clearTimeout(timeoutId);
    if (err.name === 'AbortError') {
      return res.status(504).json({
        error: 'Gateway Timeout',
        message: 'NCBI Entrez e-utilities request timed out after 15 seconds.'
      });
    }

    return res.status(500).json({
      error: 'Internal Server Error',
      message: err.message || 'Failed to fetch record from NCBI.'
    });
  }
}
