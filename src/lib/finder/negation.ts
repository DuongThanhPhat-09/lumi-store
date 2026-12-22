import { HIGH_PRICE_TERMS, INTENTS, LOW_PRICE_TERMS, MAKERS, TRAITS, type Intent, type Maker, type Trait } from './vocabulary';

/** Something the request asks to stay away from. */
export type Avoided =
  /** A quality such as "noise cancelling", or any other word, looked up in the product data. */
  | { kind: 'feature'; label: string; terms: string[]; known: boolean }
  /** A kind of product: "not headphones". `part` is for "a laptop without a keyboard", which is about what comes with it. */
  | { kind: 'type'; label: string; intent: Intent; part: boolean }
  /** "Not Apple" */
  | { kind: 'maker'; label: string; maker: Maker }
  /** "Not for travel" is about how it will be used, so it only changes the order. */
  | { kind: 'use'; label: string; trait: Trait };

export interface Negations {
  avoided: Avoided[];
  /** Mentioned as "not needed", so they must not count for or against a product. */
  optional: string[];
  /** Wished for, but not required: "preferably wireless". */
  preferred: Trait[];
  /** "Not cheap" asks for the other end of the range. */
  pricePreference: 'low' | 'high' | null;
  /** The request without the parts above. A comma marks each gap, so words on either side are not read as one phrase. */
  rest: string;
}

const escape = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`);
const either = (terms: string[]) => `(?:${[...terms].sort((a, b) => b.length - a.length).map(escape).join('|')})`;

const traitTerms = TRAITS.flatMap((trait) => trait.terms);
const priceTerms = [...LOW_PRICE_TERMS, ...HIGH_PRICE_TERMS];
const TERM = String.raw`(?<![\w-])${either([...INTENTS.flatMap((intent) => intent.terms), ...traitTerms, ...priceTerms, ...MAKERS.flatMap((maker) => maker.terms)])}(?![\w-])`;
const TRAIT = String.raw`(?<![\w-])(${either(traitTerms)})(?![\w-])`;

/** Phrases that contain a negative word but do not rule anything out. */
const IDIOMS = /\bno (?:idea|clue|preference|matter|problem|limit|rush)\b|\bnot (?:sure|certain|only|just)\b/g;

const DO_NOT = String.raw`(?:(?:do|does|did|wo|ca|would|should|must)n'?t|(?:do|does|did|will|can|would|should|must) not|cannot|never)`;
const NOT_NEEDED = String.raw`with or without|not necessarily|no need for|${DO_NOT} (?:really )?(?:need|require|care (?:about|for)|mind|have to(?: be| have)?)`;
const PART = String.raw`(?:with|has|have|having) no|without|lacking|minus`;
const REFUSED = String.raw`${DO_NOT} (?:really )?(?:want|like|have|include|be|use)|not|no|isn'?t|aren'?t|excluding|except(?: for)?|other than|anything but|instead of|rather than|avoid|hate|dislike`;
const NEGATOR = new RegExp(String.raw`(?<![\w'-])(?:(${NOT_NEEDED})|(${PART})|${REFUSED})(?![\w'-])`, 'g');

const NOT_IMPORTANT = String.raw`not (?:required|needed|necessary|important|essential|a must)`;
const OPTIONAL_AFTER = new RegExp(String.raw`${TRAIT}(?: (?:is|are))? (?:optional|${NOT_IMPORTANT}|(?:isn'?t|aren'?t) (?:required|needed|necessary|important|essential))\b`, 'g');
const PREFERRED = new RegExp(String.raw`\b(?:preferably|ideally|hopefully)(?: with)? ${TRAIT}|${TRAIT} (?:if possible|preferred|(?:would|is|are) (?:be )?(?:nice|a plus|a bonus))\b`, 'g');

/** Words between "without" and the thing itself. */
const LINK = /(?:a|an|any|the|with|have|having|has|want|need|to|be|is|are|it|that|which|them|one|ones|something|anything|looking|too|very|really|so|for)(?![\w'-])/y;
const FOR = /for\s/;
const AT_TERM = new RegExp(TERM, 'y');
/** Up to three words that are not in the vocabulary, such as "numeric keypad". */
const AT_WORD = /[\p{L}\p{N}][\p{L}\p{N}'-]*/uy;
const STOP = new Set('for with and or nor but under over above below around about that which who if because please in on at from to between is are i my me it as than up only what when while'.split(' '));
/** "I don't want headphones with noise cancelling" is still about headphones. */
const QUALIFIED = /\s*(?:with(?:out)?|that|which|having|featuring)(?![\w'-])/y;

const traitOf = (term: string) => TRAITS.find((trait) => trait.terms.includes(term));

/** Reads what a request rules out, does not need, or would merely like. Expects lower-case text. */
export function readNegations(input: string): Negations {
  const avoided: Avoided[] = [];
  const optional: string[] = [];
  const preferred: Trait[] = [];
  let pricePreference: Negations['pricePreference'] = null;

  const text = input
    .replace(IDIOMS, ' , ')
    .replace(/\bnot without\b/g, 'with')
    .replace(OPTIONAL_AFTER, (_, term: string) => {
      optional.push(traitOf(term)?.label ?? term);
      return ' , ';
    })
    .replace(PREFERRED, (_, before: string | undefined, after: string | undefined) => {
      const trait = traitOf(before ?? after ?? '');
      if (trait) preferred.push(trait);
      return ' , ';
    });

  let rest = '';
  let from = 0;
  let at = 0;
  const match = (regex: RegExp) => {
    regex.lastIndex = at;
    return regex.exec(text)?.[0];
  };
  const skipSpace = () => {
    while (text[at] === ' ') at += 1;
  };

  /** Files one thing under the right heading. */
  const file = (term: string, notNeeded: boolean, part: boolean, forUse: boolean) => {
    const trait = traitOf(term);
    // Only an ordinary product type. Broad words such as "camera" also name a feature, so they are looked up instead.
    const intent = INTENTS.find((candidate) => candidate.priority > 0 && candidate.terms.includes(term));
    const maker = MAKERS.find((candidate) => candidate.terms.includes(term));
    if (maker) {
      if (notNeeded) optional.push(maker.label);
      else avoided.push({ kind: 'maker', label: maker.label, maker });
    } else if (priceTerms.includes(term)) pricePreference = LOW_PRICE_TERMS.includes(term) ? 'high' : 'low';
    else if (intent && !trait) avoided.push({ kind: 'type', label: intent.label, intent, part });
    else if (notNeeded) optional.push(trait?.label ?? term);
    else if (trait?.feature?.includes(term)) avoided.push({ kind: 'feature', label: trait.label, terms: [...trait.feature, ...trait.keywords], known: true });
    else if (trait && forUse) avoided.push({ kind: 'use', label: trait.label, trait });
    else avoided.push({ kind: 'feature', label: term, terms: [term], known: trait !== undefined });
  };

  for (;;) {
    NEGATOR.lastIndex = from;
    const negator = NEGATOR.exec(text);
    if (!negator) break;
    const [phrase, notNeeded, part] = negator;
    rest += `${text.slice(from, negator.index)} , `;
    at = negator.index + phrase.length;

    for (;;) {
      skipSpace();
      const linkStart = at;
      while (match(LINK)) {
        at = LINK.lastIndex;
        skipSpace();
      }
      const forUse = FOR.test(text.slice(linkStart, at));
      const term = match(AT_TERM);
      if (term) {
        const start = at;
        at += term.length;
        const qualifier = part ? undefined : match(QUALIFIED);
        if (qualifier && INTENTS.some((intent) => intent.terms.includes(term))) {
          rest += ` ${text.slice(start, at)} `;
          at += qualifier.length;
          // "Don't want headphones without X" asks for X.
          if (qualifier.trim() === 'without') break;
          continue;
        }
        file(term, notNeeded !== undefined, part !== undefined, forUse);
      } else {
        const words: string[] = [];
        while (words.length < 3 && !match(AT_TERM)) {
          const word = match(AT_WORD);
          if (!word || STOP.has(word)) break;
          words.push(word);
          at += word.length;
          skipSpace();
        }
        if (words.length === 0) break;
        file(words.join(' '), notNeeded !== undefined, false, false);
      }
      skipSpace();
      // "Without A or B". After "no A and B" the second one may well be a wish, so only "without" carries over "and".
      const more = /^(?:or|nor|and)\s/.exec(text.slice(at))?.[0];
      const next = at + (more?.length ?? 0);
      if (!more || (more.startsWith('and') && (part !== 'without' || /^(?:with|for|has|have)\s/.test(text.slice(next))))) break;
      NEGATOR.lastIndex = next;
      if (NEGATOR.exec(text)?.index === next) break;
      at = next;
    }
    rest += ' , ';
    from = at;
  }
  return { avoided, optional: [...new Set(optional)], preferred, pricePreference, rest: rest + text.slice(from) };
}
