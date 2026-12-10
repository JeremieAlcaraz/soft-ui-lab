import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { SoftSwitch } from '../packages/ui/src/components/soft-switch';

describe('SoftSwitch', () => {
  it('toggles when uncontrolled and reports the new value', () => {
    const seen: boolean[] = [];
    render(<SoftSwitch label="Focus" onCheckedChange={(v) => seen.push(v)} />);
    const sw = screen.getByRole('switch', { name: 'Focus' });
    expect(sw.getAttribute('aria-checked')).toBe('false');
    fireEvent.click(sw);
    expect(sw.getAttribute('aria-checked')).toBe('true');
    expect(seen).toEqual([true]);
  });
});
