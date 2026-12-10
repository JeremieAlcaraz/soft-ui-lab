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

import { HeartBurst } from '../packages/ui/src/components/heart-burst';
import { NotificationInbox, type Notice } from '../packages/ui/src/components/notifications';
import { FilterChips } from '../packages/ui/src/components/filter-pills';
import { CatChat } from '../packages/ui/src/components/cat-chat';
import { LevelHeart } from '../packages/ui/src/components/level-heart';

describe('HeartBurst', () => {
  it('toggles aria-pressed and the count', () => {
    render(<HeartBurst count={3} label="Like it" />);
    const b = screen.getByRole('button', { name: 'Like it' });
    expect(b.getAttribute('aria-pressed')).toBe('false');
    fireEvent.click(b);
    expect(b.getAttribute('aria-pressed')).toBe('true');
    expect(b.textContent).toContain('4');
  });
});

describe('NotificationInbox', () => {
  it('shows unread count, opens and marks all read', () => {
    let notices: Notice[] = [{ id: 'a', title: 'Hi', message: 'm', time: 'now' }, { id: 'b', title: 'Yo', message: 'm', time: 'now', read: true }];
    const { rerender } = render(<NotificationInbox notices={notices} onNoticesChange={(n) => { notices = n; }} />);
    const btn = screen.getByRole('button', { name: /1 unread/ });
    fireEvent.click(btn);
    fireEvent.click(screen.getByText('Mark all read'));
    expect(notices.every((n) => n.read)).toBe(true);
    rerender(<NotificationInbox notices={notices} onNoticesChange={() => {}} />);
    expect(screen.queryByRole('button', { name: /unread/ })).toBeNull();
  });
});

describe('FilterChips', () => {
  it('toggles an option in its group', () => {
    let value: Record<string, string[]> = {};
    render(<FilterChips groups={[{ id: 'g', title: 'G', options: ['A', 'B'] }]} value={value} onChange={(v) => { value = v; }} />);
    fireEvent.click(screen.getByRole('button', { name: 'B' }));
    expect(value).toEqual({ g: ['B'] });
  });
});

describe('CatChat', () => {
  it('opens and answers with the reply function', async () => {
    render(<CatChat position="static" reply={() => 'meow'} />);
    fireEvent.click(screen.getByRole('button', { name: /Chat with/ }));
    fireEvent.change(screen.getByLabelText('Message'), { target: { value: 'hello' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send' }));
    expect(await screen.findByText('meow', {}, { timeout: 2000 })).toBeTruthy();
  });
});

describe('LevelHeart', () => {
  it('labels the level and tier', () => {
    render(<LevelHeart level={30} />);
    expect(screen.getByRole('img', { name: 'Level 30, Fresh mint' })).toBeTruthy();
  });
});
