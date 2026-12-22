import type { Product, ProductOption } from '@/types';

interface Need {
  /** What the request said, in words. */
  label: string;
  /** Whether the product data says anything about it. */
  known: (product: Product) => boolean;
  met: (product: Product, option: ProductOption | undefined) => boolean;
}
export type SizeNeeds = Record<string, Need>;

const CAPACITY = /(\d+(?:\.\d+)?)\s?(gb|tb)\b/gi;
const inGigabytes = (value: string, unit: string) => Number(value) * (unit.toLowerCase() === 'tb' ? 1024 : 1);
const capacities = (text: string) => [...text.matchAll(CAPACITY)].map(([, value = '', unit = '']) => inGigabytes(value, unit));
const specification = (product: Product, label: string) => product.specifications.find((spec) => spec.label === label)?.value ?? '';

/** Storage of one configuration. The configuration names it if it differs, otherwise the specifications do. */
function storageOf(product: Product, option: ProductOption | undefined): number[] {
  return option && product.optionLabel === 'Storage' ? capacities(option.name) : capacities(specification(product, 'Storage'));
}
const screenOf = (product: Product): number | undefined => {
  const size = /(\d+(?:\.\d+)?)-inch/.exec(specification(product, 'Display'))?.[1];
  return size === undefined ? undefined : Number(size);
};

const NUMBER = String.raw`(?<![\d.,$])(\d+(?:\.\d+)?)`;
const MEMORY = new RegExp(String.raw`(?:(?:at least|min(?:imum)?(?: of)?)\s+)?${NUMBER}\s?gb\s?(?:of\s)?(?:ram|memory)\b`, 'i');
const STORAGE = new RegExp(String.raw`(?:(?:at least|min(?:imum)?(?: of)?)\s+)?${NUMBER}\s?(gb|tb)(?:\s(?:of\s)?(?:storage|ssd|space|capacity))?(?![\w/])(?:\s?(?:or more|and up|\+))?`, 'i');
const SCREEN = new RegExp(String.raw`(?:between\s+)?${NUMBER}(?:\s?(?:-|–|to|and)\s?(\d+(?:\.\d+)?))?\s?-?\s?inch(?:es)?(?![\w/])(?:\s(?:screen|display))?`, 'i');
/** "Not 128GB" is no wish for 128 GB. Such a size is left in the text and reported as unused. */
const REFUSED = /(?:\bnot|\bno|\bwithout|n't(?: want| need)?|\bunder|\bbelow|\bless than|\bup to|\bmax(?:imum)?)\s*(?:a|an)?\s*$/i;

/** Reads storage, memory and screen size, which the product data can answer. Other sizes, such as watts, are left alone. */
export function readSizes(text: string): { needs: SizeNeeds; rest: string } {
  const needs: SizeNeeds = {};
  let rest = text;
  const take = (regex: RegExp): RegExpExecArray | null => {
    const match = regex.exec(rest);
    if (!match || REFUSED.test(rest.slice(0, match.index))) return null;
    rest = `${rest.slice(0, match.index)} ${rest.slice(match.index + match[0].length)}`;
    return match;
  };

  const memory = take(MEMORY);
  if (memory) {
    const wanted = Number(memory[1]);
    needs.memory = {
      label: `${wanted} GB memory or more`,
      known: (product) => capacities(specification(product, 'Memory')).length > 0,
      met: (product) => capacities(specification(product, 'Memory')).some((size) => size >= wanted),
    };
  }
  const storage = take(STORAGE);
  if (storage) {
    const [, value = '', unit = ''] = storage;
    const wanted = inGigabytes(value, unit);
    needs.storage = {
      label: `${value} ${unit.toUpperCase()} storage or more`,
      known: (product) => product.optionLabel === 'Storage' || capacities(specification(product, 'Storage')).length > 0,
      met: (product, option) => storageOf(product, option).some((size) => size >= wanted),
    };
  }
  const screen = take(SCREEN);
  if (screen) {
    const sizes = [screen[1], screen[2] ?? screen[1]].map(Number);
    const [low, high] = [Math.min(...sizes), Math.max(...sizes)];
    needs.screen = {
      label: low === high ? `About ${low}-inch screen` : `${low} to ${high}-inch screen`,
      known: (product) => screenOf(product) !== undefined,
      // A "14-inch" laptop often measures 14.2, so half an inch either way still fits.
      met: (product) => {
        const size = screenOf(product);
        return size !== undefined && size >= low - 0.5 && size <= high + 0.5;
      },
    };
  }
  return { needs, rest };
}

export const meetsSizes = (product: Product, option: ProductOption | undefined, needs: SizeNeeds): boolean => Object.values(needs).every((need) => need.met(product, option));
export const sizeLabels = (needs: SizeNeeds): string[] => Object.values(needs).map((need) => need.label);
