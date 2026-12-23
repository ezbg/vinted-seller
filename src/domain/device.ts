export type Brand = 'iphone' | 'samsung';

export interface Device {
  brand: Brand;
  /** Canonical source-query model, e.g. "iPhone 13" or "Samsung Galaxy S22". */
  model: string;
  /** Undefined deliberately asks an adapter to use its least-capacity variant. */
  storage?: number;
  condition: 'good condition' | string;
}

const iphonePattern = /\b(iPhone\s+(?:(?:SE\s*(?:\(?20(?:16|20|22)\)?)?)|(?:Air|\d{1,2}e?|X(?:R|S(?:\s+Max)?)?)(?:\s+(?:Pro(?:\s*Max)?|Plus|mini))?))/i;
const samsungPattern = /\b((?:Samsung\s+)?Galaxy\s+(?:S(?:[2-9]\d|1\d)(?:\+|\s*(?:FE|Ultra|Edge|Plus)\b)?|Note\s*(?:[8-9]|1\d|20)(?:\s+Ultra)?|A(?:0[3-5]|[1-7]\d)(?:\s*5G)?|Z\s*(?:Flip|Fold)\s*[2-9]))/i;
const storagePattern = /\b(\d{1,4})\s*(GB|Go|TB|To)\b/gi;
/**
 * `\b` only knows ASCII letters: it never matches next to "é" or "à", so
 * "écran", "à réparer" or "usé" slipped through. Use Unicode letters instead.
 */
function wholeWords(alternatives: RegExp): RegExp {
  return new RegExp(`(?<![\\p{L}\\p{N}_])(?:${alternatives.source})(?![\\p{L}\\p{N}_])`, 'iu');
}
const accessoryPattern = wholeWords(/bo[iî]te|coque|housse|funda|case|chargeur|cargador|c[aâ]ble|cable|adaptateur|[ée]couteurs?|vitre|protection|film|support|dragonne|batterie(?: externe)?|bateria|[ée]cran|screen|pi[èe]ce|component|tampa|alto[-\s]?falante|speaker|placa|flex|bot(?:ã|a)o|bouton|c[aâ]mera|c[âa]mara|motor|hs|hors service|non[-\s]?fonctionnel|pour pi[èe]ces?|for parts|[àa] r[ée]parer|emballage(?:\s+vide)?|paquet(?:\s+vide)?|empty\s+(?:box|package|packaging)|(?:bo[iî]te|package|packaging)\s+(?:vide|empty)|t[ée]l[ée]phone\s+(?:non\s+)?inclus|phone\s+not\s+included/);
const safetyExclusionPattern = wholeWords(/emballage\s+vide|paquet\s+vide|empty\s+(?:box|package|packaging)|(?:bo[iî]te|package|packaging)\s+(?:vide|empty)|t[ée]l[ée]phone\s+(?:non\s+)?inclus|phone\s+not\s+included|pour\s+pi[èe]ces?|for\s+parts|hors\s+service|non[-\s]?fonctionnel|[àa]\s+r[ée]parer/);

const excellentPattern = wholeWords(/très bon état|excellent|comme neuf|like new|neuf/);
// "Satisfaisant" is the lowest grade a Vinted seller can choose.
const fairPattern = wholeWords(/satisfaisant|correct|fair|us[ée]|ab[iî]m[ée]|poor/);

/** Description prose may only veto an otherwise explicit product, never select it. */
export function hasSafetyExclusion(text: string): boolean {
  return safetyExclusionPattern.test(text);
}

const canonicalWords = new Map(
  ['iPhone', 'Samsung', 'Galaxy', 'Note', 'Pro', 'Max', 'Plus', 'mini', 'Air', 'Ultra', 'Edge', 'Flip', 'Fold',
    'SE', 'FE', 'XR', 'XS', 'X', 'S', 'A', 'Z', 'G', 'e'].map((word) => [word.toLowerCase(), word])
);

function canonicalModel(value: string): string {
  // Sellers write "IPHONE 13 PRO MAX" as often as "iPhone 13 Pro Max"; the
  // provider model URL and the cache key need one spelling.
  return value.replace(/\bpro\s*max\b/i, 'Pro Max').replace(/\s+/g, ' ').trim()
    .replace(/[a-z]+/gi, (word) => canonicalWords.get(word.toLowerCase()) ?? word);
}

export function parseStorage(text: string): number | undefined {
  // "8 Go RAM 256 Go" states memory and storage: storage is always the larger.
  const capacities = Array.from(text.matchAll(storagePattern), ([, amount, unit]) =>
    /^t/i.test(unit) ? Number(amount) * 1024 : Number(amount));
  return capacities.length ? Math.max(...capacities) : undefined;
}

export function parseCondition(text: string): string {
  if (excellentPattern.test(text)) return 'excellent condition';
  if (fairPattern.test(text)) return 'fair condition';
  return 'good condition';
}

/** Extracts only the attributes allowed to influence a valuation. */
export function parseDevice(text: string): Device | undefined {
  if (accessoryPattern.test(text)) return undefined;
  const match = text.match(iphonePattern) ?? text.match(samsungPattern);
  if (!match) return undefined;
  const isIphone = /^iphone/i.test(match[1]);
  return {
    brand: isIphone ? 'iphone' : 'samsung',
    model: canonicalModel(match[1]),
    storage: parseStorage(text),
    condition: parseCondition(text)
  };
}
