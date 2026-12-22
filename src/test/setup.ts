import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach, vi } from 'vitest';

// jsdom has no layout, so nothing is ever reported as on or off screen.
vi.stubGlobal(
  'IntersectionObserver',
  class {
    observe = vi.fn();
    disconnect = vi.fn();
  },
);

// jsdom has no media queries either. None of them match, unless a test says so.
vi.stubGlobal('matchMedia', (query: string) => ({ matches: false, media: query, addEventListener: vi.fn(), removeEventListener: vi.fn() }));

beforeEach(() => {
  localStorage.clear();
});
afterEach(() => {
  cleanup();
});
