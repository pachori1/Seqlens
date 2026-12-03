import { Link } from 'react-router-dom';
import Navbar from '@/components/layout/Navbar';

export default function TemplatesPage() {
  return <>
    <Navbar />
    <main style={{ maxWidth: 720, margin: '8vh auto', padding: 24, color: 'var(--text)' }}>
      <h1>Reference templates are being verified</h1>
      <p>Earlier bundled plasmid records contained incomplete sequences and annotations outside their sequence bounds. They are unavailable for research use while we replace them with verified records.</p>
      <p>For now, import your own GenBank or FASTA file, or open a record by accession from NCBI in the workspace.</p>
      <Link to="/app" style={{ color: 'var(--blue)', fontWeight: 600 }}>Open SeqLens workspace →</Link>
    </main>
  </>;
}
