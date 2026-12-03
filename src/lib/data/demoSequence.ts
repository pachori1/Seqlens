import { POPULAR_PLASMIDS } from './popularPlasmids';
import type { DNASequence } from '@/types/sequence';

/** A partial, illustrative molecule for learning the interface; never use as a reference plasmid. */
export const DEMO_SEQUENCE: DNASequence = {
  ...POPULAR_PLASMIDS[0].sequence,
  id: 'seqlens-demo-fragment',
  name: 'SeqLens interface demo',
  description: 'Illustrative partial DNA sequence for trying the workspace. Import a verified GenBank or FASTA record for research.',
  accession: '',
  organism: '',
  source: 'template',
  features: POPULAR_PLASMIDS[0].sequence.features.filter((feature) =>
    feature.start >= 0 && feature.end < POPULAR_PLASMIDS[0].sequence.sequence.length),
};
