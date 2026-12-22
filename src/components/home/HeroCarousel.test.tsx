import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { HERO_SLIDES } from '@/data/home';
import { AUTOPLAY_MS, HeroCarousel } from './HeroCarousel';

const Where = () => <p data-testid="path">{useLocation().pathname}</p>;
const show = () =>
  render(
    <MemoryRouter>
      <Routes>
        <Route path="/" element={<HeroCarousel />} />
        <Route path="*" element={<Where />} />
      </Routes>
    </MemoryRouter>,
  );

/** jsdom loads no images, so this stands in for the network: each photo that arrives may ask for the next. */
const loadPhotos = () => {
  for (const photo of document.querySelectorAll('img')) fireEvent.load(photo);
};
const wait = (ms: number) => {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
  loadPhotos();
};
const start = () => {
  const view = show();
  loadPhotos();
  loadPhotos();
  return view;
};
const carousel = () => screen.getByRole('region', { name: 'Featured products' });
const click = (name: string | RegExp) => {
  fireEvent.click(screen.getByRole('button', { name }));
};
/** Hidden slides are left out by role queries, so exactly one group with this kind of name may be found. */
const expectSlide = (position: number) => {
  expect(screen.getByRole('group', { name: / of 5$/ })).toHaveAccessibleName(`${position} of 5`);
  expect(screen.getByRole('button', { current: true })).toHaveAccessibleName(new RegExp(`${position} of 5$`));
};
const stubReducedMotion = (matches: boolean) => {
  const listeners = new Set<() => void>();
  const state = { matches };
  vi.stubGlobal('matchMedia', () => ({
    get matches() {
      return state.matches;
    },
    addEventListener: (_: string, listener: () => void) => listeners.add(listener),
    removeEventListener: (_: string, listener: () => void) => listeners.delete(listener),
  }));
  return (value: boolean) => {
    state.matches = value;
    act(() => {
      for (const listener of listeners) listener();
    });
  };
};

const originalMatchMedia = window.matchMedia;
beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.stubGlobal('matchMedia', originalMatchMedia);
});

describe('hero carousel', () => {
  it('opens on the first product and loads only its photo at first', () => {
    show();
    expectSlide(1);
    const [photo, ...others] = document.querySelectorAll('img');
    expect(others).toEqual([]);
    expect(photo).toHaveAttribute('alt', HERO_SLIDES[0].alt);
    expect(photo).toHaveAttribute('fetchpriority', 'high');
    loadPhotos();
    expect(document.querySelectorAll('img')).toHaveLength(2);
  });

  it('goes to the next product and from the last back to the first', () => {
    start();
    for (const position of [2, 3, 4, 5, 1]) {
      click('Next product');
      expectSlide(position);
    }
  });

  it('goes to the previous product and from the first to the last', () => {
    start();
    for (const position of [5, 4]) {
      click('Previous product');
      expectSlide(position);
    }
  });

  it('has an indicator for each product', () => {
    start();
    expect(within(screen.getByRole('group', { name: 'Choose a product' })).getAllByRole('button')).toHaveLength(5);
    click('Show Samsung Galaxy S24 Ultra, 3 of 5');
    expectSlide(3);
  });

  it('moves on every five seconds without announcing it', () => {
    start();
    wait(AUTOPLAY_MS - 1);
    expectSlide(1);
    wait(1);
    expectSlide(2);
    wait(AUTOPLAY_MS);
    expectSlide(3);
    expect(document.querySelector('[aria-live]')).toBeEmptyDOMElement();
    click('Next product');
    expect(document.querySelector('[aria-live]')).toHaveTextContent('Apple AirPods (2nd generation), 4 of 5');
  });

  it('gives a product its full time after a manual change', () => {
    start();
    wait(AUTOPLAY_MS - 1000);
    click('Next product');
    loadPhotos();
    wait(AUTOPLAY_MS - 1);
    expectSlide(2);
    wait(1);
    expectSlide(3);
  });

  it('waits until the next photo has arrived', () => {
    show();
    act(() => {
      vi.advanceTimersByTime(AUTOPLAY_MS * 3);
    });
    expectSlide(1);
  });

  it('pauses while the mouse is over it, but not for a finger', () => {
    start();
    fireEvent.pointerEnter(carousel(), { pointerType: 'mouse' });
    wait(AUTOPLAY_MS * 3);
    expectSlide(1);
    fireEvent.pointerLeave(carousel(), { pointerType: 'mouse' });
    wait(AUTOPLAY_MS);
    expectSlide(2);
    fireEvent.pointerEnter(carousel(), { pointerType: 'touch' });
    wait(AUTOPLAY_MS);
    expectSlide(3);
  });

  it('pauses while keyboard focus is inside', () => {
    start();
    const button = screen.getByRole('button', { name: 'Next product' });
    act(() => {
      button.focus();
    });
    wait(AUTOPLAY_MS * 3);
    expectSlide(1);
    act(() => {
      button.blur();
    });
    wait(AUTOPLAY_MS);
    expectSlide(2);
  });

  it('pauses while the tab is in the background', () => {
    start();
    const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    fireEvent(document, new Event('visibilitychange'));
    wait(AUTOPLAY_MS * 3);
    expectSlide(1);
    hidden.mockReturnValue(false);
    fireEvent(document, new Event('visibilitychange'));
    wait(AUTOPLAY_MS);
    expectSlide(2);
  });

  it('never moves by itself with reduced motion, also when that is turned on later', () => {
    const setReduced = stubReducedMotion(false);
    start();
    wait(AUTOPLAY_MS);
    expectSlide(2);
    setReduced(true);
    wait(AUTOPLAY_MS * 3);
    expectSlide(2);
    click('Next product');
    expectSlide(3);
  });

  it('links each product to its own page', () => {
    start();
    click('Next product');
    const link = screen.getByRole('link', { name: /^View Apple iPhone 16: The back of/ });
    expect(link).toHaveAttribute('href', '/product/iphone-16');
    fireEvent.click(link);
    expect(screen.getByTestId('path')).toHaveTextContent('/product/iphone-16');
  });

  it('links to the photo credits of the product on screen', () => {
    start();
    click('Previous product');
    expect(screen.getByRole('link', { name: 'Photo credits for Sony WH-1000XM3' })).toHaveAttribute('href', '/image-credits#wh-1000xm3');
  });

  it('keeps the other slides away from the keyboard and screen readers', () => {
    start();
    click('Next product');
    const all = [...document.querySelectorAll('[aria-roledescription="slide"]')];
    expect(all).toHaveLength(5);
    expect(all.map((slide) => slide.hasAttribute('inert'))).toEqual([true, false, true, true, true]);
    expect(all.map((slide) => slide.getAttribute('aria-hidden'))).toEqual(['true', 'false', 'true', 'true', 'true']);
    expect(screen.getAllByRole('link', { name: /^View / })).toHaveLength(1);
    expect(document.querySelector('a button, a a, button a')).toBeNull();
  });

  it('never has more than one timer and leaves none behind', () => {
    const { unmount } = start();
    expect(vi.getTimerCount()).toBe(1);
    for (let turn = 0; turn < 6; turn += 1) {
      click('Next product');
      loadPhotos();
    }
    expect(vi.getTimerCount()).toBe(1);
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});
