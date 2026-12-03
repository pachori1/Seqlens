import type { DNASequence, Feature, FeatureType } from '@/types/sequence';
import type { GenbankRecord, GenbankLocus, GenbankFeature, LocationSegment } from '@/types/genbank';
import { featureColor } from '@/lib/utils/colors';
import { generateId } from '@/lib/utils/formatters';

const FEATURE_TYPE_MAP: Record<string, FeatureType> = {
  CDS: 'CDS',
  gene: 'gene',
  repeat_region: 'repeat_region',
  variation: 'variation',
  tRNA: 'tRNA',
  rRNA: 'rRNA',
  promoter: 'promoter',
  terminator: 'terminator',
  RBS: 'RBS',
  rep_origin: 'rep_origin',
  misc_feature: 'misc_feature',
  primer_bind: 'primer_bind',
  sig_peptide: 'CDS',
  transit_peptide: 'CDS',
  mat_peptide: 'CDS',
  regulatory: 'promoter',
};

function parseLocation(locString: string): { isComplement: boolean; isJoin: boolean; segments: LocationSegment[] } {
  const splitOuter = (text: string): string[] => {
    const pieces: string[] = [];
    let depth = 0;
    let from = 0;
    for (let i = 0; i < text.length; i++) {
      if (text[i] === '(') depth++;
      else if (text[i] === ')') depth--;
      else if (text[i] === ',' && depth === 0) { pieces.push(text.slice(from, i)); from = i + 1; }
    }
    pieces.push(text.slice(from));
    return pieces;
  };
  const visit = (text: string, reverse: boolean): { joined: boolean; segments: LocationSegment[] } | null => {
    const value = text.trim();
    if (value.startsWith('complement(') && value.endsWith(')')) return visit(value.slice(11, -1), !reverse);
    const joined = /^(join|order)\(/.exec(value);
    if (joined && value.endsWith(')')) {
      const parts = splitOuter(value.slice(joined[0].length, -1));
      const children = parts.map((part) => visit(part, reverse));
      if (children.some((child) => child === null)) return null;
      return { joined: true, segments: children.flatMap((child) => child!.segments) };
    }
    const match = /^(<)?(\d+)(?:\.\.(>)?(\d+))?$/.exec(value);
    if (!match) return null;
    const start = Number(match[2]) - 1;
    const end = Number(match[4] ?? match[2]) - 1;
    if (start < 0 || end < start) return null;
    return { joined: false, segments: [{ start, end, isComplement: reverse, isPartial5: !!match[1], isPartial3: !!match[3] }] };
  };
  const result = visit(locString, false);
  if (!result || !result.segments.length || result.segments.some((segment) => segment.isComplement !== result.segments[0].isComplement)) {
    return { isComplement: false, isJoin: false, segments: [] };
  }
  return { isComplement: result.segments[0].isComplement, isJoin: result.joined, segments: result.segments };
}

export function parseGenBankRaw(text: string): GenbankRecord {
  const lines = text.split(/\r?\n/);
  
  const locus: GenbankLocus = { name: '', length: 0, moleculeType: '', topology: 'linear', division: '', date: '' };
  const features: GenbankFeature[] = [];
  const sequenceChunks: string[] = [];
  
  let section: 'HEADER' | 'FEATURES' | 'ORIGIN' = 'HEADER';
  let currentFeature: GenbankFeature | null = null;
  let currentQualifierKey = '';
  let currentQualifierValue = '';
  let definition = '';
  let accession = '';
  let organism = '';
  let currentHeader = '';
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.trim() === '//') continue;
    
    if (line.startsWith('LOCUS       ')) {
      const parts = line.replace(/\s+/g, ' ').trim().split(' ');
      locus.name = parts[1] || '';
      locus.length = parseInt(parts[2], 10) || 0;
      locus.moleculeType = parts[4] || '';
      locus.topology = (parts[5] === 'circular' || parts[6] === 'circular' || line.includes('circular')) ? 'circular' : 'linear';
      locus.date = parts[parts.length - 1] || '';
      continue;
    }
    if (section === 'HEADER') {
      const key = line.slice(0, 12).trim();
      if (key) currentHeader = key;
      if (key === 'DEFINITION' || (!key && currentHeader === 'DEFINITION')) definition += (definition ? ' ' : '') + line.slice(12).trim();
      if (key === 'ACCESSION') accession = line.slice(12).trim().split(/\s+/)[0] || '';
      if (key === 'ORGANISM') organism = line.slice(12).trim();
    }
    
    if (line.startsWith('FEATURES')) {
      section = 'FEATURES';
      continue;
    }
    
    if (line.startsWith('ORIGIN')) {
      section = 'ORIGIN';
      continue;
    }
    
    if (section === 'FEATURES') {
      if (line.startsWith('     ') && line.charAt(5) !== ' ' && line.charAt(5) !== '/') {
        if (currentFeature) {
           if (currentQualifierKey) {
             currentFeature.qualifiers[currentQualifierKey] = currentFeature.qualifiers[currentQualifierKey] || [];
             currentFeature.qualifiers[currentQualifierKey].push(currentQualifierValue.replace(/^"|"$/g, '').replace(/""/g, '"'));
           }
           features.push(currentFeature);
        }
        
        const typeMatch = line.match(/^ {5}(\S+)\s+(.+)$/);
        if (typeMatch) {
          const type = typeMatch[1];
          let locationStr = typeMatch[2];
          
          let j = i + 1;
          while (j < lines.length && lines[j].startsWith('                     ') && !lines[j].trim().startsWith('/')) {
             locationStr += lines[j].trim();
             i = j;
             j++;
          }
          
          const loc = parseLocation(locationStr);
          currentFeature = {
            key: type,
            location: loc.segments,
            isComplement: loc.isComplement,
            isJoin: loc.isJoin,
            qualifiers: {}
          };
          currentQualifierKey = '';
          currentQualifierValue = '';
        }
      } else if (line.startsWith('                     /')) {
        if (currentFeature && currentQualifierKey) {
           currentFeature.qualifiers[currentQualifierKey] = currentFeature.qualifiers[currentQualifierKey] || [];
           currentFeature.qualifiers[currentQualifierKey].push(currentQualifierValue.replace(/^"|"$/g, '').replace(/""/g, '"'));
        }
        
        const qualMatch = line.trim().match(/^\/([^=]+)(?:=(.*))?$/);
        if (qualMatch) {
           currentQualifierKey = qualMatch[1];
           currentQualifierValue = qualMatch[2] || 'true';
        }
      } else if (line.startsWith('                     ')) {
        if (currentQualifierKey) {
           currentQualifierValue += (currentQualifierValue.endsWith('"') ? '' : ' ') + line.trim();
        }
      }
    } else if (section === 'ORIGIN') {
      sequenceChunks.push(line.replace(/[\s0-9]/g, '').toUpperCase());
    }
  }
  
  if (currentFeature) {
    if (currentQualifierKey) {
       currentFeature.qualifiers[currentQualifierKey] = currentFeature.qualifiers[currentQualifierKey] || [];
       currentFeature.qualifiers[currentQualifierKey].push(currentQualifierValue.replace(/^"|"$/g, '').replace(/""/g, '"'));
    }
    features.push(currentFeature);
  }
  
  return { 
    locus, 
    definition, 
    accession, 
    version: '', 
    organism, 
    features, 
    sequence: sequenceChunks.join(''), 
    rawText: text 
  };
}

function getFeatureName(feature: GenbankFeature): string {
  if (feature.qualifiers['label']?.length) return feature.qualifiers['label'][0];
  if (feature.qualifiers['gene']?.length) return feature.qualifiers['gene'][0];
  if (feature.qualifiers['product']?.length) {
    return feature.qualifiers['product'][0];
  }
  if (feature.qualifiers['note']?.length) {
    return feature.qualifiers['note'][0];
  }
  return feature.key;
}

function determineFeatureType(feature: GenbankFeature): FeatureType {
  const name = getFeatureName(feature).toLowerCase();
  const product = (feature.qualifiers['product']?.[0] || '').toLowerCase();
  const gene = (feature.qualifiers['gene']?.[0] || '').toLowerCase();
  
  const searchStr = `${name} ${product} ${gene}`;
  
  const terms = new Set(searchStr.split(/[^a-z0-9]+/).filter(Boolean));
  if (['ampr', 'bla', 'kanr', 'neor', 'cmr', 'tetr'].some((term) => terms.has(term))) {
    return 'resistance';
  }
  
  return FEATURE_TYPE_MAP[feature.key] || 'custom';
}

export function genbankRecordToSequence(record: GenbankRecord): DNASequence {
  const validFeatures = record.features.filter((f) => f.location.length > 0 && f.location.every((segment) => segment.start >= 0 && segment.end < record.sequence.length));
  const warnings: string[] = [];
  if (validFeatures.length !== record.features.length) warnings.push(`${record.features.length - validFeatures.length} feature(s) had unsupported or out-of-range locations and were skipped.`);
  if (record.locus.length && record.locus.length !== record.sequence.length) warnings.push(`LOCUS declares ${record.locus.length.toLocaleString()} bp, but ORIGIN contains ${record.sequence.length.toLocaleString()} bases.`);
  const features: Feature[] = validFeatures.map(f => {
    const type = determineFeatureType(f);
    const primarySegment = f.location[0] || { start: 0, end: 0 };
    const finalSegment = f.location[f.location.length - 1] || primarySegment;
    return {
      id: generateId(),
      name: getFeatureName(f),
      type,
      start: primarySegment.start,
      end: finalSegment.end,
      originalType: f.key,
      segments: f.location.length > 1 ? f.location.map((segment) => ({ start: segment.start, end: segment.end, isPartial5: segment.isPartial5, isPartial3: segment.isPartial3 })) : undefined,
      strand: f.isComplement ? '-' : '+',
      color: featureColor(type),
      notes: f.qualifiers['note']?.[0] || '',
      qualifiers: f.qualifiers,
      translation: f.qualifiers['translation']?.[0],
      isPartial: primarySegment.isPartial3 || primarySegment.isPartial5
    };
  });
  
  return {
    id: generateId(),
    name: record.locus.name || 'Untitled Sequence',
    sequence: record.sequence,
    topology: record.locus.topology,
    features,
    description: record.definition || '',
    accession: record.accession || '',
    organism: record.organism || '',
    source: 'file',
    createdAt: new Date(),
    updatedAt: new Date(),
    importWarnings: warnings
  };
}

export function parseGenBank(text: string): DNASequence {
  const record = parseGenBankRaw(text);
  return genbankRecordToSequence(record);
}
