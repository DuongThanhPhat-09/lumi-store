import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { QuantityStepper } from './QuantityStepper';

const changed = vi.fn();
function Stepper({ start, max, disabled }: { start: number; max: number; disabled?: boolean }) {
  const [value, setValue] = useState(start);
  return <QuantityStepper label="Arc One" value={value} max={max} disabled={disabled} onChange={(next) => { changed(next); setValue(next); }} />;
}
const button = (name: string) => screen.getByRole('button', { name });
const value = () => screen.getByRole('status').textContent;

describe('the quantity buttons', () => {
  it.each([
    ['Increase quantity', 2, '3'],
    ['Decrease quantity', 2, '1'],
  ])('%s keeps keyboard focus at the limit and does nothing more', async (name, start, limit) => {
    changed.mockClear();
    render(<Stepper start={start} max={3} />);
    button(name).focus();
    await userEvent.keyboard('{Enter}');
    expect(value()).toBe(limit);
    expect(button(name)).toHaveFocus();
    expect(button(name)).toHaveAttribute('aria-disabled', 'true');

    await userEvent.keyboard('{Enter} ');
    await userEvent.click(button(name));
    expect(value()).toBe(limit);
    expect(changed).toHaveBeenCalledTimes(1);
  });

  it('is available again after a step back', async () => {
    render(<Stepper start={3} max={3} />);
    await userEvent.click(button('Decrease quantity'));
    expect(button('Increase quantity')).not.toHaveAttribute('aria-disabled');
  });

  it('is really disabled when nothing can be bought', () => {
    render(<Stepper start={1} max={0} disabled />);
    expect(button('Increase quantity')).toBeDisabled();
    expect(button('Decrease quantity')).toBeDisabled();
  });
});
