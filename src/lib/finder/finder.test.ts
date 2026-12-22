import { describe, expect, it } from 'vitest';
import { products } from '@/data/products';
import { isAvailable } from '@/lib/catalog';
import { EXAMPLE_QUERIES, extractBudget, findProducts, type FinderResult } from './index';

const find = (query: string) => findProducts(query, products);
const found = (result: FinderResult) => ('recommendations' in result ? result.recommendations.map(({ product }) => product) : []);

describe('Smart Product Finder', () => {
  it.each(EXAMPLE_QUERIES)('answers the example "%s"', (query) => {
    const result = find(query);
    expect(result.status).toBe('matched');
    expect(found(result).length).toBeGreaterThan(0);
  });

  it('respects product type and budget', () => {
    const headphones = found(find('Headphones under $150'));
    expect(headphones.every((product) => product.price <= 150 && product.keywords.includes('headphones'))).toBe(true);
    const watches = found(find('Smartwatch under $300'));
    expect(watches.every((product) => product.price <= 300 && product.category === 'wearables')).toBe(true);
  });

  it('puts the cheapest first when asked for budget products', () => {
    const prices = found(find('Budget accessories')).map((product) => product.price);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });

  it('prefers the specific product over the device it belongs to', () => {
    expect(find('charger for my laptop').criteria.subject).toBe('Chargers');
    expect(find('laptop for work').criteria.subject).toBe('Laptops');
  });

  it.each([
    ['under $150', { min: null, max: 150 }],
    ['less than 1,200 dollars', { min: null, max: 1200 }],
    ['$100 to $300', { min: 100, max: 300 }],
    ['between 300 and 100', { min: 100, max: 300 }],
    ['over $500', { min: 500, max: null }],
    ['around $200', { min: 150, max: 250 }],
    ['under $1k', { min: null, max: 1000 }],
    ['something nice', { min: null, max: null }],
    // Negated limits
    ['not over $500', { min: null, max: 500 }],
    ['nothing above $500', { min: null, max: 500 }],
    ['no more than $500', { min: null, max: 500 }],
    ["don't want to spend more than $500", { min: null, max: 500 }],
    ['not under $500', { min: 500, max: null }],
    ['no less than $500', { min: 500, max: null }],
    // Both ends
    ['over $100 and under $200', { min: 100, max: 200 }],
    ['under $200 but at least $100', { min: 100, max: 200 }],
    ['more than $100 and not over $200', { min: 100, max: 200 }],
    ['$100 min $200 max', { min: 100, max: 200 }],
    ['over $200 and under $100', { min: 100, max: 200 }],
    ['$100 or more', { min: 100, max: null }],
    // Measurements
    ['13-14 inch', { min: null, max: null }],
    ['between 13 and 14 inches', { min: null, max: null }],
    ['under 14in', { min: null, max: null }],
    ['at least 65W', { min: null, max: null }],
    ['256 to 512 GB', { min: null, max: null }],
    ['up to 2TB', { min: null, max: null }],
    ['over 144 Hz', { min: null, max: null }],
    ['under 40 mm', { min: null, max: null }],
    ['max 30 cm', { min: null, max: null }],
    ['13-14 inch under $1,500', { min: null, max: 1500 }],
    ['65W between $20 and $80', { min: 20, max: 80 }],
    ['100 to 300 with 65W', { min: 100, max: 300 }],
    // A currency sign always means a price. A lone number never does.
    ['$65', { min: null, max: 65 }],
    ['under $100 w', { min: null, max: 100 }],
    ['under 100 w/ a microphone', { min: null, max: 100 }],
    ['14', { min: null, max: null }],
    ['under 300', { min: null, max: 300 }],
  ])('reads the budget in "%s"', (text, budget) => {
    expect(extractBudget(text).budget).toEqual(budget);
  });

  it('follows a negated or double limit all the way to the suggestions', () => {
    const phones = find('phone not over $500');
    expect(phones.status).toBe('matched');
    expect(found(phones).every((product) => product.price <= 500)).toBe(true);
    const headphones = found(find('headphones over $100 and under $200'));
    expect(headphones.length).toBeGreaterThan(0);
    expect(headphones.every((product) => product.price >= 100 && product.price <= 200)).toBe(true);
  });

  it.each(['13-14 inch laptop', 'laptop under 14 inch', '14" laptop'])('does not read a screen size as a budget in "%s"', (query) => {
    const result = find(query);
    expect(result).toMatchObject({ status: 'matched', criteria: { subject: 'Laptops', budget: { min: null, max: null } } });
  });

  it('offers the closest options when nothing fits the budget', () => {
    const result = find('laptop under $100');
    expect(result.status).toBe('closest');
    expect(found(result).every((product) => product.price > 100)).toBe(true);
  });

  it.each(['', 'asdf qwerty', 'a drone under $200', 'hello'])('does not guess when it does not understand "%s"', (query) => {
    expect(find(query).status).toBe('not-understood');
  });

  describe('conditions', () => {
    const slugs = (query: string) => found(find(query)).map((product) => product.slug);
    const lists = (product: (typeof products)[number], keyword: string) => product.keywords.includes(keyword);

    it.each(['noise cancelling headphones', 'headphones with ANC', 'headphones not without ANC'])('requires a feature that is asked for: "%s"', (query) => {
      const result = find(query);
      expect(result).toMatchObject({ status: 'matched', criteria: { traits: ['noise cancelling'], avoided: [] } });
      expect(found(result).every((product) => lists(product, 'noise cancelling'))).toBe(true);
    });

    it.each([
      'headphones without noise cancelling',
      'headphones with no ANC',
      "I don't want headphones with noise cancelling",
      'I don’t want ANC headphones',
      'headphones w/o anc',
      'wireless headphones without ANC',
      'headphones without noise cancelling and with bluetooth',
      'wireless, not noise cancelling, headphones',
    ])('leaves out a feature that is refused: "%s"', (query) => {
      const result = find(query);
      expect(result).toMatchObject({ status: 'matched', criteria: { subject: 'Headphones', avoided: ['noise cancelling'], unverified: [] } });
      expect(found(result).length).toBeGreaterThan(0);
      expect(found(result).some((product) => lists(product, 'noise cancelling'))).toBe(false);
    });

    it('keeps what is wanted next to what is refused', () => {
      expect(find('wireless headphones without ANC').criteria.traits).toEqual(['wireless']);
      expect(slugs('earbuds with no ANC')).toEqual(['bud-air-earbuds']);
    });

    it.each(["I don't want wireless headphones", 'non-wireless headphones', 'headphones without anc or bluetooth'])('says so when every product has what is refused: "%s"', (query) => {
      expect(find(query)).toMatchObject({ status: 'no-match', criteria: { subject: 'Headphones' } });
    });

    it('combines features with a budget', () => {
      expect(find('headphones under $200 without ANC')).toMatchObject({ status: 'matched', criteria: { budget: { min: null, max: 200 }, avoided: ['noise cancelling'] } });
      expect(slugs('headphones under $200 without ANC')).toEqual(['arc-lite-headphones']);
      expect(find("I don't want to spend more than $300 on a watch without gps")).toMatchObject({ criteria: { budget: { min: null, max: 300 }, avoided: ['gps'] } });
      const tooCheap = find('noise cancelling headphones under $150');
      expect(tooCheap.status).toBe('closest');
      expect(found(tooCheap).every((product) => lists(product, 'noise cancelling'))).toBe(true);
    });

    it.each([
      ['laptop without touchscreen', 'no touchscreen'],
      ['laptop without a touch screen', 'no touchscreen'],
      ['wireless laptop', 'wireless'],
      ['laptop without a numeric keypad', 'no numeric keypad'],
    ])('admits what the product data cannot answer: "%s"', (query, condition) => {
      expect(find(query)).toMatchObject({ status: 'matched', criteria: { subject: 'Laptops', traits: [], avoided: [], unverified: [condition] } });
    });

    it('uses the specifications where they do answer', () => {
      expect(find('smart display without touchscreen')).toMatchObject({ status: 'no-match', criteria: { avoided: ['touchscreen'], unverified: [] } });
      expect(slugs('phone not foldable')).not.toContain('veyra-fold');
    });

    it.each([
      ["I don't need ANC, just headphones", { optional: ['noise cancelling'], traits: [], avoided: [] }],
      ['headphones with or without ANC', { optional: ['noise cancelling'], traits: [], avoided: [] }],
      ['headphones, noise cancelling not required', { optional: ['noise cancelling'], traits: [], avoided: [] }],
      ['headphones preferably with ANC', { preferred: ['noise cancelling'], traits: [], avoided: [] }],
    ])('does not turn a side note into a condition: "%s"', (query, criteria) => {
      expect(find(query)).toMatchObject({ status: 'matched', criteria });
      expect(slugs(query)).toEqual(expect.arrayContaining(['arc-one-headphones', 'arc-lite-headphones']));
    });

    it.each(['headphones with ANC without noise cancelling', 'wireless headphones that are not wireless'])('points out a contradiction: "%s"', (query) => {
      expect(find(query).status).toBe('conflict');
    });

    it('tells kinds of product apart from features', () => {
      expect(found(find('audio but not headphones')).some((product) => lists(product, 'headphones'))).toBe(false);
      expect(find('earbuds, not headphones')).toMatchObject({ status: 'matched', criteria: { subject: 'Earbuds', unverified: [] } });
      expect(find('laptop without a keyboard')).toMatchObject({ criteria: { subject: 'Laptops', unverified: ['no keyboards'] } });
      expect(find("I don't want headphones").status).toBe('not-understood');
    });

    it('steers away from a use without ruling anything out', () => {
      const lamps = find('lamp not for the bedroom');
      expect(lamps.criteria.notFor).toEqual(['the bedroom']);
      expect(found(lamps).map((product) => product.slug)).toEqual(['hearthe-glow-bulb', 'hearthe-dome-lamp']);
      expect(find('not too expensive headphones').criteria.pricePreference).toBe('low');
    });

    it.each([
      ['headphones 200$', 200, []],
      ['headphones USD 200', 200, []],
      ['headphones under €200', null, ['€200']],
      ['headphones under 200 euros', null, ['200 euros']],
      ['laptop 1500', null, ['1500']],
      ['13-14 inch laptop', null, ['13-14 inch']],
      ['13-14 inch laptop under $1000', 1000, ['13-14 inch']],
    ])('only takes a clear dollar amount as a budget: "%s"', (query, max, unusedAmounts) => {
      expect(find(query).criteria).toMatchObject({ budget: { min: null, max }, unusedAmounts, unknownWords: [] });
    });
  });

  it('reports the words it could not use', () => {
    expect(find('turquoise headphones').criteria.unknownWords).toEqual(['turquoise']);
  });

  it('only suggests available catalog products, and always gives the same answer', () => {
    for (const query of [...EXAMPLE_QUERIES, 'laptop stand', 'air purifier', 'gift under $100', 'premium audio']) {
      const result = find(query);
      expect(found(result).every((product) => products.includes(product) && isAvailable(product))).toBe(true);
      expect(find(query)).toEqual(result);
    }
  });
});
