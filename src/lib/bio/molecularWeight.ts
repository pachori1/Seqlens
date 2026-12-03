export function molecularWeightDsDNA(length: number): number {
  return length * 649;
}

export function molecularWeightSsDNA(seq: string): number {
  const s = seq.toUpperCase();
  let mw = 0;
  for (let i = 0; i < s.length; i++) {
    const char = s[i];
    if (char === 'A') mw += 313.2;
    else if (char === 'T') mw += 304.2;
    else if (char === 'G') mw += 329.2;
    else if (char === 'C') mw += 289.2;
    else mw += 308.95; // average
  }
  if (seq.length > 0) mw += 61.96; // 5' monophosphate + 3' OH
  return mw;
}

export function molecularWeightRNA(seq: string): number {
  const s = seq.toUpperCase().replace(/T/g, 'U');
  let mw = 0;
  for (let i = 0; i < s.length; i++) {
    const char = s[i];
    if (char === 'A') mw += 329.2;
    else if (char === 'U') mw += 306.2;
    else if (char === 'G') mw += 345.2;
    else if (char === 'C') mw += 305.2;
    else mw += 321.45; // average
  }
  if (seq.length > 0) mw += 159.0; // 5' triphosphate + 3' OH
  return mw;
}

export function formatMolecularWeight(mw: number): string {
  if (mw >= 1_000_000) {
    return (mw / 1_000_000).toFixed(2) + ' MDa';
  } else if (mw >= 1_000) {
    return (mw / 1_000).toFixed(1) + ' kDa';
  } else {
    return mw.toLocaleString('en-US', { maximumFractionDigits: 0 }) + ' Da';
  }
}
