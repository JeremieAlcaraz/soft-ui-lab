import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { SoftSwitch } from '../packages/ui/src/components/soft-switch';
import { ReaderModal } from '../packages/ui/src/components/reader-modal';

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

describe('ReaderModal', () => {
  const chapters = [{ id: 'a', title: 'First', pages: ['Page one text.', 'Page two text.'] }, { id: 'b', title: 'Second', pages: ['Last page.'] }];
  it('turns pages with the arrow keys and closes on Escape', async () => {
    let open = true;
    render(<ReaderModal open onOpenChange={(v) => { open = v; }} chapters={chapters} title="Sample" />);
    expect(screen.getByRole('dialog', { name: 'Sample' })).toBeTruthy();
    expect(screen.getByText('Page one text.')).toBeTruthy();
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    expect(await screen.findByText('Page two text.')).toBeTruthy();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(open).toBe(false);
  });
});
