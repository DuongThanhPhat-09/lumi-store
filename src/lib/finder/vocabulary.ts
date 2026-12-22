import type { CategoryId, Product } from '@/types';

/** A kind of product the finder can recognise in plain text. */
export interface Intent {
  label: string;
  /** Lower-case words or phrases. Matched on word boundaries. */
  terms: string[];
  match: (product: Product) => boolean;
  /**
   * 2: beats device words ("laptop stand" is a stand, not a laptop).
   * 1: ordinary product type. 0: broad or ambiguous word, used only if nothing else matches.
   */
  priority: 0 | 1 | 2;
}

const has =
  (...keywords: string[]) =>
  (product: Product) =>
    keywords.some((keyword) => product.keywords.includes(keyword));
const inCategory = (category: CategoryId) => (product: Product) => product.category === category;

export const INTENTS: Intent[] = [
  { label: 'Laptop stands', terms: ['laptop stand', 'laptop stands', 'stand', 'stands', 'riser'], match: has('laptop stand'), priority: 2 },
  { label: 'Chargers', terms: ['charger', 'chargers', 'charging', 'adapter', 'charging dock', 'charging pad'], match: has('charger'), priority: 2 },
  { label: 'Power banks', terms: ['power bank', 'power banks', 'powerbank', 'portable charger', 'battery pack'], match: has('power bank'), priority: 2 },
  { label: 'Cables', terms: ['cable', 'cables', 'lead', 'cord'], match: has('cable'), priority: 2 },
  { label: 'USB-C hubs', terms: ['usb hub', 'usb-c hub', 'usb c hub', 'dongle', 'docking station'], match: (p) => p.type === 'USB-C hub', priority: 2 },
  { label: 'Accessories', terms: ['accessory', 'accessories'], match: inCategory('accessories'), priority: 2 },

  { label: 'Headphones', terms: ['headphone', 'headphones', 'headset', 'over-ear', 'over ear', 'on-ear', 'on ear', 'cans'], match: has('headphones'), priority: 1 },
  { label: 'Earbuds', terms: ['earbud', 'earbuds', 'earphone', 'earphones', 'in-ear', 'in ear', 'buds'], match: has('earbuds'), priority: 1 },
  { label: 'Soundbars', terms: ['soundbar', 'sound bar', 'soundbars', 'tv speaker', 'tv sound'], match: has('soundbar'), priority: 1 },
  { label: 'Speakers', terms: ['speaker', 'speakers'], match: has('speakers'), priority: 1 },
  { label: 'Turntables', terms: ['turntable', 'turntables', 'record player', 'vinyl'], match: has('turntable'), priority: 1 },
  { label: 'Smartphones', terms: ['phone', 'phones', 'smartphone', 'smartphones', 'mobile', 'cellphone'], match: inCategory('smartphones'), priority: 1 },
  { label: 'Laptops', terms: ['laptop', 'laptops', 'notebook', 'notebooks'], match: has('laptop'), priority: 1 },
  { label: 'Tablets', terms: ['tablet', 'tablets', 'drawing tablet'], match: has('tablet'), priority: 1 },
  { label: 'Monitors', terms: ['monitor', 'monitors', 'external display', 'external screen'], match: has('monitor'), priority: 1 },
  { label: 'Desktops', terms: ['desktop', 'desktops', 'workstation', 'desktop computer'], match: has('desktop'), priority: 1 },
  { label: 'Keyboards', terms: ['keyboard', 'keyboards'], match: has('keyboard'), priority: 1 },
  { label: 'Mice', terms: ['mouse', 'mice'], match: has('mouse'), priority: 1 },
  { label: 'Fitness trackers', terms: ['fitness tracker', 'fitness band', 'activity tracker', 'tracker'], match: has('fitness tracker', 'tracker'), priority: 1 },
  { label: 'Smartwatches', terms: ['smartwatch', 'smartwatches', 'smart watch', 'watch', 'watches'], match: has('smartwatch'), priority: 1 },
  { label: 'Smart rings', terms: ['ring', 'rings', 'smart ring'], match: has('smart ring'), priority: 1 },
  { label: 'Smart glasses', terms: ['glasses', 'sunglasses', 'smart glasses'], match: has('glasses'), priority: 1 },
  { label: 'Lighting', terms: ['lamp', 'lamps', 'light', 'lights', 'lighting', 'bulb', 'bulbs'], match: has('light'), priority: 1 },
  { label: 'Thermostats', terms: ['thermostat', 'thermostats', 'heating'], match: has('thermostat'), priority: 1 },
  { label: 'Air purifiers', terms: ['air purifier', 'purifier', 'air filter'], match: has('air purifier'), priority: 1 },
  { label: 'Smart displays', terms: ['smart display', 'home hub', 'smart hub'], match: has('smart display'), priority: 1 },
  { label: 'Security cameras', terms: ['security camera', 'indoor camera', 'home camera'], match: has('security camera'), priority: 1 },

  { label: 'Security cameras', terms: ['camera', 'cameras', 'security'], match: has('security camera'), priority: 0 },
  { label: 'Hubs', terms: ['hub', 'hubs'], match: has('hub'), priority: 0 },
  { label: 'Audio', terms: ['audio', 'sound', 'hi-fi', 'hifi'], match: inCategory('audio'), priority: 0 },
  { label: 'Computing', terms: ['computer', 'computers', 'computing', 'pc'], match: has('computer'), priority: 0 },
  { label: 'Wearables', terms: ['wearable', 'wearables'], match: inCategory('wearables'), priority: 0 },
  { label: 'Smart home', terms: ['smart home', 'home automation'], match: inCategory('smart-home'), priority: 0 },
];

/** A need or quality that nudges ranking and explains why a product was suggested. */
export interface Trait {
  label: string;
  terms: string[];
  keywords: string[];
  /** Terms that name something a product either has or does not have. Asking for one is a requirement, not a preference. */
  feature?: string[];
}

export const TRAITS: Trait[] = [
  { label: 'wireless', terms: ['wireless', 'bluetooth', 'cordless'], keywords: ['wireless', 'wireless charger', 'bluetooth'], feature: ['wireless', 'cordless'] },
  {
    label: 'noise cancelling',
    terms: ['active noise cancelling', 'active noise canceling', 'noise cancelling', 'noise canceling', 'noise-cancelling', 'noise-canceling', 'noise cancellation', 'anc', 'quiet'],
    keywords: ['noise cancelling'],
    feature: ['active noise cancelling', 'active noise canceling', 'noise cancelling', 'noise canceling', 'noise-cancelling', 'noise-canceling', 'noise cancellation', 'anc'],
  },
  { label: 'work', terms: ['work', 'working', 'office', 'business', 'productivity', 'desk'], keywords: ['work', 'office', 'productivity', 'desk'] },
  { label: 'study', terms: ['study', 'studying', 'student', 'students', 'school', 'college', 'university'], keywords: ['student', 'study'] },
  { label: 'travel', terms: ['travel', 'travelling', 'traveling', 'commute', 'commuting', 'flight', 'flights', 'portable'], keywords: ['travel', 'commute', 'portable'] },
  { label: 'creative work', terms: ['creative', 'editing', 'design', 'drawing', 'sketching', 'photo', 'video'], keywords: ['creative', 'editing', 'drawing'] },
  { label: 'sport', terms: ['sport', 'sports', 'gym', 'running', 'run', 'workout', 'fitness', 'exercise'], keywords: ['sport', 'running', 'fitness'] },
  { label: 'health', terms: ['health', 'sleep', 'wellness', 'recovery'], keywords: ['health', 'sleep'] },
  { label: 'outdoors', terms: ['outdoor', 'outdoors', 'beach', 'camping', 'garden', 'waterproof'], keywords: ['outdoor', 'waterproof'] },
  { label: 'music', terms: ['music', 'listening'], keywords: ['music'] },
  { label: 'the living room', terms: ['living room', 'lounge', 'tv', 'movies', 'film', 'films'], keywords: ['living room', 'tv', 'movies'] },
  { label: 'the bedroom', terms: ['bedroom', 'bedside', 'night'], keywords: ['bedroom', 'bedside'] },
  { label: 'gifting', terms: ['gift', 'gifts', 'present', 'birthday'], keywords: ['gift'] },
  { label: 'photography', terms: ['camera', 'photography', 'photos'], keywords: ['photography', 'camera'] },
  { label: 'a compact size', terms: ['small', 'compact', 'mini', 'light weight', 'lightweight'], keywords: ['compact', 'small', 'lightweight', 'minimal'] },
  { label: 'the home', terms: ['home', 'house', 'apartment'], keywords: ['home'] },
];

export const LOW_PRICE_TERMS = ['cheap', 'cheapest', 'budget', 'affordable', 'inexpensive', 'low cost', 'low-cost', 'good value'];
export const HIGH_PRICE_TERMS = ['premium', 'high-end', 'high end', 'flagship', 'luxury', 'top of the range', 'best', 'expensive', 'pricey'];

/** Words that carry no product meaning, so they are never reported as unknown. */
export const FILLER = new Set(
  `a about all am an and any are around as at be between bit but buy can could cost costs dollar dollars do does else find for from get give good great have help i i'd i'll i'm if im in is it
  item items just kind least less like look looking max maximum me min minimum more most my need needs new nice not of on one or over please price priced product products recommend recommendation
  recommendations shop show so some someone something spend spending suggest than that the them there thing things this to too under up us usd use using want wants we what which who will with within
  would you your day daily every everyday really very pair set decent below above`
    .split(/\s+/)
    .filter(Boolean),
);
