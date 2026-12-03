const COMPLEMENT_MAP: Record<string, string> = {
  A: 'T', T: 'A', G: 'C', C: 'G', U: 'A',
  N: 'N', R: 'Y', Y: 'R', S: 'S', W: 'W',
  K: 'M', M: 'K', B: 'V', D: 'H', H: 'D', V: 'B',
  a: 't', t: 'a', g: 'c', c: 'g', u: 'a',
  n: 'n', r: 'y', y: 'r', s: 's', w: 'w',
  k: 'm', m: 'k', b: 'v', d: 'h', h: 'd', v: 'b',
};

export function complementBase(base: string): string {
  return COMPLEMENT_MAP[base] || base;
}

export function complement(seq: string): string {
  let result = '';
  for (let i = 0; i < seq.length; i++) {
    result += complementBase(seq[i]);
  }
  return result;
}

export function reverse(seq: string): string {
  return seq.split('').reverse().join('');
}

export function reverseComplement(seq: string): string {
  return reverse(complement(seq));
}

export function isValidDNABase(char: string): boolean {
  return COMPLEMENT_MAP.hasOwnProperty(char);
}

export function normalizeSequence(seq: string): string {
  return seq.replace(/[\s0-9]/g, '').toUpperCase();
}
