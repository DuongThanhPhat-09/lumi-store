import { isAvailable, priceOf } from '@/lib/catalog';
import { formatPrice } from '@/lib/format';
import { normalize, popularity } from '@/lib/product-filters';
import type { Product, ProductOption } from '@/types';
import { readNegations, type Avoided } from './negation';
import { readSizes, meetsSizes, sizeLabels, type SizeNeeds } from './sizes';
import { FILLER, HIGH_PRICE_TERMS, INTENTS, LOW_PRICE_TERMS, MAKERS, OTHER_MAKERS, TRAITS, type Intent, type Trait } from './vocabulary';

export interface Budget {
  min: number | null;
  max: number | null;
}

export interface FinderCriteria {
  /** Product type that was recognised, if any. */
  subject: string | null;
  /** Brands and product families that were named. One of them has to match. */
  makers: string[];
  /** Storage, memory and screen size that were asked for, in words. */
  sizes: string[];
  budget: Budget;
  traits: string[];
  pricePreference: 'low' | 'high' | null;
  /** Uses to steer away from. They change the order only. */
  notFor: string[];
  /** Features and product types that were left out of the results. */
  avoided: string[];
  /** Wished for, but not required. */
  preferred: string[];
  /** Mentioned as not needed, so they changed nothing. */
  optional: string[];
  /** Conditions the product data says nothing about, so the results may not meet them. */
  unverified: string[];
  /** Asked for and ruled out in the same request. */
  conflicts: string[];
  /** Sizes, ratings, other currencies and lone numbers. They are never guessed to be a budget. */
  unusedAmounts: string[];
  /** Words that were not understood and did not affect the results. */
  unknownWords: string[];
}

export interface Recommendation {
  product: Product;
  /** The cheapest configuration that has what was asked for. */
  option?: ProductOption;
  price: number;
  reasons: string[];
}

export type FinderResult =
  | { status: 'matched'; criteria: FinderCriteria; recommendations: Recommendation[] }
  /** The request made sense, but nothing in stock fits the budget. The closest options are listed instead. */
  | { status: 'closest'; criteria: FinderCriteria; recommendations: Recommendation[] }
  | { status: 'no-match'; criteria: FinderCriteria }
  /** The request asks for something and rules it out at the same time. */
  | { status: 'conflict'; criteria: FinderCriteria }
  | { status: 'not-understood'; criteria: FinderCriteria };

export const EXAMPLE_QUERIES = ['iPhone under $800', 'Samsung phone with 256GB storage', 'Wireless headphones under $200', 'MacBook for programming', 'Gaming laptop under $1500'];

const AMOUNT = String.raw`\$?\s?(\d[\d,]*(?:\.\d+)?)\s?(k\b)?\s?(?:dollars|usd|bucks)?`;
const amount = (digits: string | undefined, thousands: string | undefined) => Number((digits ?? '').replaceAll(',', '')) * (thousands ? 1000 : 1);
const pattern = (source: string) => new RegExp(source, 'i');

/**
 * Sizes and ratings such as "13-14 inch", "65W" or "144 Hz". Their numbers are never a price.
 * An amount with a currency sign is always a price, and "in" only counts when attached ("14in").
 */
const UNIT = String.raw`(?:\s?-?\s?(?:inch(?:es)?|mm|cm|gb|tb|mah|watts?|w|[kmg]?hz)|in)(?![\w/])`;
const NUMBER = String.raw`(?<!\$\s?)(?<![\d.,])\d[\d,]*(?:\.\d+)?`;
const MEASUREMENT = new RegExp(String.raw`(?:between\s+${NUMBER}\s+and\s+|${NUMBER}\s*(?:-|–|to|or)\s*)?${NUMBER}${UNIT}`, 'gi');

const OVER = '(?:over|above|more than|higher than|exceed(?:ing)?)';
const UNDER = '(?:under|below|less than|lower than|cheaper than)';
/** "not", "nothing", "don't want to spend" and so on, which turn the limit that follows around. */
const NOT = String.raw`\b(?:not|no|nothing|never|without|cannot|(?:do|does|is|must|should|wo|ca)n['’]t)(?:\s+(?:want|to|be|go|going|cost|costing|spend|spending|pay|paying|priced|anything))*\s+`;

const RANGE = pattern(String.raw`(?:between\s+|from\s+)?${AMOUNT}\s*(?:-|–|to|and)\s*${AMOUNT}`);
const ABOUT = pattern(String.raw`(?:around|about|roughly|approximately|near)\s*${AMOUNT}`);
const BARE = /\$\s?(\d[\d,]*(?:\.\d+)?)\s?(k\b)?/i;
/** Tried in order. The negated forms come first, because each one contains the opposite limit. */
const LIMITS: { end: keyof Budget; regex: RegExp }[] = [
  { end: 'max', regex: pattern(String.raw`${NOT}${OVER}\s*${AMOUNT}`) },
  { end: 'min', regex: pattern(String.raw`${NOT}${UNDER}\s*${AMOUNT}`) },
  { end: 'max', regex: pattern(String.raw`\b(?:${UNDER}|up to|max(?:imum)?(?: of)?|within|at most|budget(?: of| is)?)\s*${AMOUNT}`) },
  { end: 'min', regex: pattern(String.raw`\b(?:${OVER}|at least|min(?:imum)?(?: of)?|starting at)\s*${AMOUNT}`) },
  { end: 'max', regex: pattern(String.raw`${AMOUNT}\s*(?:or less|or under|max(?:imum)?|budget|tops)`) },
  { end: 'min', regex: pattern(String.raw`${AMOUNT}\s*(?:or more|or over|and up|min(?:imum)?)`) },
];

/** Reads a budget such as "under $150", "over $100 and under $200" or "around 200 dollars" and returns the remaining text. */
export function extractBudget(text: string): { budget: Budget; rest: string } {
  let rest = text;
  // The same text with measurements blanked out, so positions in one are valid in the other.
  let prices = text.replace(MEASUREMENT, (match) => match.replace(/\d/g, '#'));
  const take = (regex: RegExp): [number, number] | null => {
    const match = regex.exec(prices);
    if (!match) return null;
    const cut = (value: string) => value.slice(0, match.index) + ' '.repeat(match[0].length) + value.slice(match.index + match[0].length);
    prices = cut(prices);
    rest = cut(rest);
    return [amount(match[1], match[2]), amount(match[3], match[4])];
  };

  const range = take(RANGE);
  if (range) return { budget: { min: Math.min(...range), max: Math.max(...range) }, rest };

  const budget: Budget = { min: null, max: null };
  for (const { end, regex } of LIMITS) if (budget[end] === null) budget[end] = take(regex)?.[0] ?? null;
  if (budget.min !== null && budget.max !== null && budget.min > budget.max) return { budget: { min: budget.max, max: budget.min }, rest };
  if (budget.min !== null || budget.max !== null) return { budget, rest };

  const about = take(ABOUT);
  if (about) return { budget: { min: Math.round(about[0] * 0.75), max: Math.round(about[0] * 1.25) }, rest };
  return { budget: { min: null, max: take(BARE)?.[0] ?? null }, rest };
}

const escape = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`);
const findTerm = (text: string, term: string) => new RegExp(String.raw`(?<![\w-])${escape(term)}(?![\w-])`).exec(text)?.index ?? -1;

function detectIntent(text: string): Intent | null {
  const hits = INTENTS.flatMap((intent) => {
    const found = intent.terms.map((term) => ({ index: findTerm(text, term), length: term.length })).filter(({ index }) => index >= 0);
    const best = found.sort((a, b) => b.length - a.length)[0];
    return best ? [{ intent, ...best }] : [];
  });
  hits.sort((a, b) => b.intent.priority - a.intent.priority || a.index - b.index || b.length - a.length);
  return hits[0]?.intent ?? null;
}

const includesAny = (text: string, terms: readonly string[]) => terms.some((term) => findTerm(text, term) >= 0);

/** Amounts in a currency the store does not use. Converting them would mean inventing a rate. */
const OTHER_CURRENCY = /[€£¥₫]\s?\d[\d.,]*(?:\s?k\b)?|\b\d[\d.,]*(?:\s?k)?\s?(?:[€£¥₫]|(?:eur|euros?|gbp|pounds?|yen|jpy|vnd|cad|aud)\b)/g;

/** Evens out spelling, so the rules after it only have to know one form. */
const clean = (input: string) =>
  normalize(input)
    .replaceAll('’', "'")
    .replace(/(\d)\s?["”″]/g, '$1 inch')
    .replace(/[?!;:"“”()]|\.(?=\s|$)/g, ' , ')
    .replace(/\bus\$|\busd\s?(?=\d)/g, '$')
    .replace(/(?<![$\d.,])(\d[\d,.]*k?)\s?\$(?!\s?\d)/g, '$$$1')
    .replace(/\bw\/o\b/g, 'without')
    .replace(/\bnon[- ]/g, 'not ')
    .replace(/\btouch[- ]screen/g, 'touchscreen')
    .replace(/\s+/g, ' ');

/** Takes every match out of the text and lists what was found. */
function pull(text: string, regex: RegExp): { found: string[]; rest: string } {
  const found: string[] = [];
  const rest = text.replace(regex, (match) => {
    found.push(match.trim());
    return ' , ';
  });
  return { found, rest };
}

function parse(input: string) {
  const currencies = pull(clean(input), OTHER_CURRENCY);
  const { budget, rest } = extractBudget(currencies.rest);
  const { needs, rest: withoutSizes } = readSizes(rest);
  const measurements = pull(withoutSizes, MEASUREMENT);
  const { avoided, optional, preferred, pricePreference: refusedPrice, rest: wanted } = readNegations(measurements.rest.replace(/\s+/g, ' ').trim());

  const text = wanted.replace(/\s+/g, ' ').trim();
  const intent = detectIntent(text);
  // "Apple Watch" also contains the brand. The longer name says more, so it is the one that counts.
  const makers = MAKERS.filter((maker) => includesAny(text, maker.terms)).filter((maker, _, all) => !all.some((other) => other !== maker && other.terms.some((term) => maker.terms.some((part) => term !== part && term.includes(part) && includesAny(text, [term])))));
  const traits = TRAITS.filter((trait) => includesAny(text, trait.terms) && !intent?.terms.some((term) => trait.terms.includes(term) && includesAny(text, [term])));
  const pricePreference = refusedPrice ?? (includesAny(text, LOW_PRICE_TERMS) ? 'low' : includesAny(text, HIGH_PRICE_TERMS) ? 'high' : null);
  /** Named outright. "Quiet" or "bluetooth" only hint at a feature. */
  const required = traits.filter((trait) => includesAny(text, trait.feature ?? []));
  const isWanted = (item: Avoided) => (item.kind === 'type' ? item.intent === intent : item.kind === 'maker' ? makers.includes(item.maker) : item.kind === 'use' ? traits.includes(item.trait) : includesAny(text, item.terms));

  const known = [...INTENTS.flatMap((i) => i.terms), ...TRAITS.flatMap((t) => t.terms), ...MAKERS.flatMap((maker) => maker.terms), ...LOW_PRICE_TERMS, ...HIGH_PRICE_TERMS].sort((a, b) => b.length - a.length);
  const leftover = known.reduce((value, term) => value.replace(new RegExp(String.raw`(?<![\w-])${escape(term)}(?![\w-])`, 'g'), ' '), text);
  const words = [...new Set(leftover.split(/[^\p{L}\p{N}'-]+/u))];
  const unknownWords = words.filter((word) => /\p{L}{2,}/u.test(word) && !FILLER.has(word));
  const noBudget = budget.min === null && budget.max === null;

  const criteria: FinderCriteria = {
    subject: intent?.label ?? null,
    makers: makers.map((maker) => maker.label),
    sizes: sizeLabels(needs),
    budget,
    traits: traits.map((trait) => trait.label),
    pricePreference,
    notFor: [],
    avoided: [],
    preferred: preferred.map((trait) => trait.label),
    optional: optional.filter((label) => !avoided.some((item) => item.label === label)),
    unverified: [],
    conflicts: [...new Set(avoided.filter(isWanted).map((item) => item.label))],
    // A lone number is only worth a mention when it could have been meant as a budget.
    unusedAmounts: [...currencies.found, ...measurements.found, ...(noBudget ? words.filter((word) => /^\d{2,}$/.test(word)) : [])],
    unknownWords,
  };
  return { criteria, intent, makers, needs, traits, required, avoided, preferred };
}

const inBudget = (price: number, { min, max }: Budget) => (min === null || price >= min) && (max === null || price <= max);

/** A product together with the configuration that would be bought, so a budget is checked against the right price. */
interface Candidate {
  product: Product;
  option?: ProductOption;
  price: number;
}

/** The cheapest configuration in stock that has the storage asked for. Undefined when there is none. */
function configure(product: Product, needs: SizeNeeds): Candidate | undefined {
  if (product.options.length === 0) return meetsSizes(product, undefined, needs) ? { product, price: product.price } : undefined;
  const [option] = product.options.filter((item) => !item.soldOut && meetsSizes(product, item, needs)).sort((a, b) => a.extra - b.extra);
  return option && { product, option, price: priceOf(product, option).price };
}
const meets = (product: Product, trait: Trait) => trait.keywords.some((keyword) => product.keywords.includes(keyword));

/** Whether the product data names one of the terms, in the keywords or the specifications. A specification such as "no camera" does not count. */
function lists(product: Product, terms: string[]): boolean {
  const specifications = product.specifications.map(({ label, value }) => `${label}, ${value}`.toLowerCase().replace(/\bno \w+/g, ''));
  const text = [...product.keywords, ...specifications].join(' | ');
  return terms.some((term) => new RegExp(String.raw`(?<!\w)${escape(term)}(?:s|es)?(?!\w)`).test(text));
}

function explain({ product, option, price }: Candidate, criteria: FinderCriteria, traits: Trait[], absent: string[]): string[] {
  const matched = traits.filter((trait) => meets(product, trait)).map((trait) => trait.label);
  const { max } = criteria.budget;
  return [
    ...(option && criteria.sizes.length ? [`${option.name} for ${formatPrice(price)}`] : []),
    ...(matched.length ? [`Matches ${matched.join(' and ')}`] : []),
    ...(absent.length ? [`No ${absent.join(' or ')} listed`] : []),
    ...(max !== null && price <= max ? [price === max ? 'Right on budget' : `${formatPrice(max - price)} under budget`] : []),
    ...(max !== null && price > max ? [`${formatPrice(price - max)} over budget`] : []),
    ...(product.bestSeller ? ['Best seller'] : []),
    `Sample rating ${product.rating.toFixed(1)}`,
  ].slice(0, 3);
}

/**
 * Applies what the request requires and rules out. A condition only counts if the data mentions it for at least one of these products.
 * Otherwise nothing is known about it, and it is reported as unverified instead of quietly treated as met.
 */
function applyConditions(candidates: Product[], required: Trait[], avoided: Avoided[]) {
  const unverified: string[] = [];
  const dropped: Avoided[] = [];
  let left = candidates;
  for (const trait of required) {
    if (candidates.some((product) => meets(product, trait))) left = left.filter((product) => meets(product, trait));
    else unverified.push(trait.label);
  }
  for (const item of avoided) {
    if (item.kind === 'use') continue;
    // "Earbuds, not headphones": every earbud also counts as a headphone, so the product type already settles it.
    if (item.kind === 'type' && candidates.every((product) => item.intent.match(product))) continue;
    const has = (product: Product) => (item.kind === 'type' ? item.intent.match(product) : item.kind === 'maker' ? item.maker.match(product) : lists(product, item.terms));
    if (candidates.some(has)) {
      left = left.filter((product) => !has(product));
      dropped.push(item);
    } else if (item.kind === 'maker') dropped.push(item);
    else if (item.kind === 'feature' || item.part) unverified.push(`no ${item.label.toLowerCase()}`);
    // What is left is another kind of product, which the results do not include anyway.
  }
  return { left, dropped, unverified };
}

/** Deterministic, rule-based matching over the local catalog. No model or external service is involved. */
export function findProducts(input: string, catalog: readonly Product[], limit = 4): FinderResult {
  const { criteria: request, intent, makers, needs, traits, required, avoided, preferred } = parse(input);
  const { budget, pricePreference, unknownWords } = request;
  const hasBudget = budget.min !== null || budget.max !== null;
  const wishes = [...traits, ...preferred];
  const named = (product: Product) => makers.length === 0 || makers.some((maker) => maker.match(product));

  // Without a product type, guessing around an unknown word ("drone under $200") would mislead.
  const strange = [...unknownWords, ...avoided.flatMap((item) => (item.kind === 'feature' && !item.known ? [item.label] : []))];
  const hasSize = request.sizes.length > 0;
  // A brand that is not sold here changes the question, so other brands are not offered in its place.
  if (makers.length === 0 && unknownWords.some((word) => OTHER_MAKERS.includes(word))) return { status: 'not-understood', criteria: { ...request, unknownWords: unknownWords.filter((word) => OTHER_MAKERS.includes(word)) } };
  if (!intent && makers.length === 0 && ((!wishes.length && !hasBudget && !pricePreference && !hasSize) || strange.length > 0)) return { status: 'not-understood', criteria: { ...request, unknownWords: strange } };
  if (request.conflicts.length) return { status: 'conflict', criteria: request };

  const inStock = catalog.filter((product) => isAvailable(product) && named(product) && (intent ? intent.match(product) : makers.length > 0 || wishes.length === 0 || wishes.some((trait) => meets(product, trait))));
  const { left, dropped, unverified: unchecked } = applyConditions(inStock, required, avoided);
  // A size nobody states for these products cannot be checked. It is reported, like any other condition without data.
  const checkable: SizeNeeds = Object.fromEntries(Object.entries(needs).filter(([, need]) => inStock.some((product) => need.known(product))));
  const unverified = [...unchecked, ...sizeLabels(Object.fromEntries(Object.entries(needs).filter(([key]) => !(key in checkable))))];
  const candidates = left.flatMap((product) => configure(product, checkable) ?? []);
  const notFor = avoided.flatMap((item) => (item.kind === 'use' ? [item.trait] : []));
  const criteria: FinderCriteria = {
    ...request,
    sizes: sizeLabels(checkable),
    traits: request.traits.filter((label) => !unverified.includes(label)),
    notFor: notFor.map((trait) => trait.label),
    avoided: dropped.map((item) => item.label),
    unverified,
  };
  const absent = dropped.filter((item) => item.kind === 'feature').map((item) => item.label);

  const count = (product: Product, list: Trait[]) => list.filter((trait) => meets(product, trait)).length;
  /** Earbuds count as headphones, and a detachable tablet as a laptop, but the thing itself comes first. */
  const isTheThing = (product: Product) => intent !== null && product.type.toLowerCase().includes(intent.label.toLowerCase().replace(/s$/, ''));
  const score = (product: Product) => (count(product, wishes) - count(product, notFor) + (isTheThing(product) ? 1 : 0)) * 4 + popularity(product);
  const byPrice = (a: Candidate, b: Candidate) => a.price - b.price;
  const rank = (list: Candidate[]) =>
    [...list].sort((a, b) => {
      if (pricePreference === 'low') return byPrice(a, b);
      if (pricePreference === 'high') return byPrice(b, a);
      return score(b.product) - score(a.product) || byPrice(a, b);
    });
  const describe = (list: Candidate[]): Recommendation[] => list.slice(0, limit).map((candidate) => ({ ...candidate, reasons: explain(candidate, criteria, wishes, absent) }));

  const affordable = candidates.filter(({ price }) => inBudget(price, budget));
  if (affordable.length) return { status: 'matched', criteria, recommendations: describe(rank(affordable)) };
  if (candidates.length && hasBudget) {
    const target = budget.max ?? budget.min ?? 0;
    const nearest = [...candidates].sort((a, b) => Math.abs(a.price - target) - Math.abs(b.price - target));
    return { status: 'closest', criteria, recommendations: describe(nearest.slice(0, 2)) };
  }
  return { status: 'no-match', criteria };
}
