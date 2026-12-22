import { fireEvent, screen } from '@testing-library/dom';
import { render } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { Picture } from './Picture';

it('shows the alt text of a broken image, but does not report it as ready', () => {
  const onReady = vi.fn();
  render(<Picture image={{ src: '/missing.webp', srcSet: '' }} alt="Arc One in Sand" sizes="100px" onReady={onReady} />);
  const image = screen.getByRole('img', { name: 'Arc One in Sand' });
  expect(image).toHaveClass('opacity-0');
  fireEvent.error(image);
  expect(image).toHaveClass('opacity-100');
  expect(onReady).not.toHaveBeenCalled();
});
