import { brands } from '@/lib/catalog';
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
  { label: 'Keyboards', terms: ['keyboard', 'keyboards'], match: has('keyboard'), priority: 2 },
  { label: 'Mice', terms: ['mouse', 'mice'], match: has('mouse'), priority: 2 },
  { label: 'Trackpads', terms: ['trackpad', 'trackpads', 'touchpad'], match: has('trackpad'), priority: 2 },
  { label: 'Webcams', terms: ['webcam', 'webcams', 'web camera'], match: has('webcam'), priority: 2 },
  { label: 'Controllers', terms: ['controller', 'controllers', 'gamepad', 'gamepads', 'joystick'], match: has('controller'), priority: 2 },
  { label: 'Chargers', terms: ['charger', 'chargers', 'charging', 'charging pad', 'power adapter'], match: has('charger'), priority: 2 },
  { label: 'Styluses', terms: ['stylus', 'pencil', 'digital pen'], match: has('stylus'), priority: 2 },
  { label: 'Item trackers', terms: ['item tracker', 'key finder', 'tag', 'tags', 'luggage tracker'], match: has('item tracker'), priority: 2 },
  { label: 'Streaming players', terms: ['streaming player', 'streaming stick', 'media player', 'tv box', 'streaming box'], match: has('streaming player'), priority: 2 },
  { label: 'Accessories', terms: ['accessory', 'accessories'], match: inCategory('accessories'), priority: 2 },

  { label: 'VR headsets', terms: ['vr headset', 'vr', 'virtual reality', 'mixed reality'], match: has('vr headset'), priority: 2 },
  { label: 'Headphones', terms: ['headphone', 'headphones', 'headset', 'over-ear', 'over ear', 'on-ear', 'on ear', 'cans'], match: has('headphones'), priority: 1 },
  { label: 'Earbuds', terms: ['earbud', 'earbuds', 'earphone', 'earphones', 'in-ear', 'in ear', 'buds'], match: has('earbuds'), priority: 1 },
  { label: 'Speakers', terms: ['speaker', 'speakers'], match: has('speaker'), priority: 1 },
  { label: 'Smartphones', terms: ['phone', 'phones', 'smartphone', 'smartphones', 'mobile', 'cellphone'], match: inCategory('smartphones'), priority: 1 },
  { label: 'Laptops', terms: ['laptop', 'laptops', 'notebook', 'notebooks'], match: has('laptop'), priority: 1 },
  { label: 'E-readers', terms: ['e-reader', 'e-readers', 'ereader', 'ebook reader', 'e-book reader'], match: has('e-reader'), priority: 1 },
  { label: 'Tablets', terms: ['tablet', 'tablets', 'drawing tablet'], match: has('tablet'), priority: 1 },
  { label: 'Desktops', terms: ['desktop', 'desktops', 'workstation', 'desktop computer', 'all-in-one'], match: has('desktop'), priority: 1 },
  { label: 'Fitness trackers', terms: ['fitness tracker', 'fitness band', 'activity tracker'], match: has('fitness tracker'), priority: 1 },
  { label: 'Smartwatches', terms: ['smartwatch', 'smartwatches', 'smart watch', 'watch', 'watches'], match: has('smartwatch'), priority: 1 },
  { label: 'Action cameras', terms: ['action camera', 'action cameras', 'action cam'], match: has('action camera'), priority: 1 },
  { label: 'Drones', terms: ['drone', 'drones', 'quadcopter'], match: has('drone'), priority: 1 },
  { label: 'Game consoles', terms: ['console', 'consoles', 'game console', 'gaming console'], match: has('console'), priority: 1 },
  { label: 'Handheld consoles', terms: ['handheld', 'handhelds', 'handheld console'], match: has('handheld'), priority: 1 },

  { label: 'Cameras', terms: ['camera', 'cameras', 'mirrorless', 'mirrorless camera'], match: inCategory('cameras'), priority: 0 },
  { label: 'Audio', terms: ['audio', 'sound', 'hi-fi', 'hifi'], match: inCategory('audio'), priority: 0 },
  { label: 'Computers', terms: ['computer', 'computers', 'computing', 'pc'], match: inCategory('computers'), priority: 0 },
  { label: 'Wearables', terms: ['wearable', 'wearables', 'tracker', 'trackers'], match: inCategory('wearables'), priority: 0 },
];

/** A brand, or a family of products such as iPhone. Naming one is a requirement. */
export interface Maker {
  label: string;
  terms: string[];
  match: (product: Product) => boolean;
}

const named =
  (...words: string[]) =>
  (product: Product) =>
    words.some((word) => product.name.toLowerCase().includes(word));

const FAMILIES: Maker[] = [
  { label: 'iPhone', terms: ['iphone', 'iphones'], match: named('iphone') },
  { label: 'iPad', terms: ['ipad', 'ipads'], match: named('ipad') },
  { label: 'MacBook', terms: ['macbook', 'macbooks', 'mac book'], match: named('macbook') },
  { label: 'Mac', terms: ['mac', 'macs', 'imac', 'mac mini'], match: named('mac') },
  { label: 'AirPods', terms: ['airpods', 'airpod'], match: named('airpods') },
  { label: 'Apple Watch', terms: ['apple watch'], match: (product) => product.brand === 'Apple' && product.keywords.includes('smartwatch') },
  { label: 'Galaxy', terms: ['galaxy'], match: named('galaxy') },
  { label: 'Pixel', terms: ['pixel'], match: named('pixel') },
  { label: 'ThinkPad', terms: ['thinkpad', 'thinkpads'], match: named('thinkpad') },
  { label: 'PlayStation', terms: ['playstation', 'ps5', 'play station'], match: (product) => product.keywords.includes('playstation') },
  { label: 'Xbox', terms: ['xbox'], match: named('xbox') },
  { label: 'Nintendo Switch', terms: ['switch', 'nintendo switch'], match: named('switch') },
  { label: 'Kindle', terms: ['kindle'], match: named('kindle') },
];

export const MAKERS: Maker[] = [...FAMILIES, ...brands.map((brand) => ({ label: brand, terms: [brand.toLowerCase()], match: (product: Product) => product.brand === brand }))];

/** Well-known makers the store does not carry. Named in an answer, never silently ignored. */
export const OTHER_MAKERS = ['huawei', 'xiaomi', 'oneplus', 'oppo', 'motorola', 'nokia', 'lg', 'panasonic', 'philips', 'msi', 'toshiba', 'acer', 'hp', 'realme', 'vivo', 'honor'];

/** A need or quality that nudges ranking and explains why a product was suggested. */
export interface Trait {
  label: string;
  terms: string[];
  keywords: string[];
  /** Terms that name something a product either has or does not have. Asking for one is a requirement, not a preference. */
  feature?: string[];
}

export const TRAITS: Trait[] = [
  { label: 'wireless', terms: ['wireless', 'bluetooth', 'cordless'], keywords: ['wireless', 'bluetooth'], feature: ['wireless', 'cordless'] },
  {
    label: 'noise cancelling',
    terms: ['active noise cancelling', 'active noise canceling', 'noise cancelling', 'noise canceling', 'noise-cancelling', 'noise-canceling', 'noise cancellation', 'anc', 'quiet'],
    keywords: ['noise cancelling'],
    feature: ['active noise cancelling', 'active noise canceling', 'noise cancelling', 'noise canceling', 'noise-cancelling', 'noise-canceling', 'noise cancellation', 'anc'],
  },
  { label: 'gaming', terms: ['gaming', 'games', 'game', 'gamer', 'gamers'], keywords: ['gaming'], feature: ['gaming'] },
  { label: 'foldable', terms: ['foldable', 'folding', 'fold', 'flip'], keywords: ['foldable'], feature: ['foldable', 'folding'] },
  { label: 'mechanical', terms: ['mechanical'], keywords: ['mechanical'], feature: ['mechanical'] },
  { label: 'OLED', terms: ['oled', 'amoled'], keywords: ['oled'], feature: ['oled', 'amoled'] },
  { label: 'programming', terms: ['programming', 'coding', 'code', 'developer', 'developers', 'software development', 'development'], keywords: ['programming'] },
  { label: 'work', terms: ['work', 'working', 'office', 'business', 'productivity', 'desk'], keywords: ['work', 'productivity'] },
  { label: 'study', terms: ['study', 'studying', 'student', 'students', 'school', 'college', 'university'], keywords: ['student', 'study'] },
  { label: 'travel', terms: ['travel', 'travelling', 'traveling', 'commute', 'commuting', 'flight', 'flights', 'portable'], keywords: ['travel', 'portable'] },
  { label: 'creative work', terms: ['creative', 'editing', 'design', 'drawing', 'sketching'], keywords: ['creative', 'editing', 'drawing'] },
  { label: 'video', terms: ['video', 'vlog', 'vlogging', 'vlogger', 'filming', 'youtube'], keywords: ['video', 'vlogging'] },
  { label: 'sport', terms: ['sport', 'sports', 'gym', 'running', 'run', 'workout', 'fitness', 'exercise'], keywords: ['sport', 'running', 'fitness'] },
  { label: 'health', terms: ['health', 'sleep', 'wellness', 'recovery'], keywords: ['health', 'sleep'] },
  { label: 'outdoors', terms: ['outdoor', 'outdoors', 'beach', 'camping', 'hiking', 'garden', 'waterproof', 'pool'], keywords: ['outdoor', 'waterproof'] },
  { label: 'music', terms: ['music', 'listening'], keywords: ['music'] },
  { label: 'reading', terms: ['reading', 'books', 'ebooks', 'e-books'], keywords: ['reading'] },
  { label: 'photography', terms: ['camera', 'photography', 'photos', 'photo'], keywords: ['photography', 'camera'] },
  { label: 'a compact size', terms: ['small', 'compact', 'mini', 'light weight', 'lightweight', 'thin'], keywords: ['compact', 'lightweight'] },
  { label: 'the home', terms: ['home', 'house', 'apartment', 'living room'], keywords: ['home'] },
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
