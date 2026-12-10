import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { addReply, CommentThread, countComments, toggleLike, type ThreadComment } from '../packages/ui/src/components/comment-thread';
import { layoutStep, neighbors, type SimNode } from '../packages/ui/src/components/local-graph';
import { CalendarView, googleCalendarUrl, monthGrid, toICS, type EventItem } from '../packages/ui/src/components/events-kit';

const tree: ThreadComment[] = [{ id: 'a', author: 'Owl', content: 'Hi', time: 'now', likes: 1, replies: [{ id: 'b', author: 'Fox', content: 'Yo', time: 'now', likes: 0, replies: [] }] }];

describe('comment tree helpers', () => {
  it('adds a deep reply, toggles likes and counts', () => {
    const t = addReply(tree, 'b', { id: 'c', author: 'Me', content: 'Deep', time: 'now', likes: 0, replies: [] });
    expect(t[0].replies[0].replies[0].id).toBe('c');
    expect(countComments(t)).toBe(3);
    const liked = toggleLike(t, 'b');
    expect(liked[0].replies[0]).toMatchObject({ liked: true, likes: 1 });
    expect(toggleLike(liked, 'b')[0].replies[0]).toMatchObject({ liked: false, likes: 0 });
    expect(tree[0].replies[0].replies).toHaveLength(0);
  });
  it('replies inline from the thread', () => {
    let next = tree;
    render(<CommentThread comments={tree} onCommentsChange={(t) => { next = t; }} me="Me" />);
    fireEvent.click(screen.getAllByRole('button', { name: 'Reply' })[1]);
    fireEvent.change(screen.getByLabelText('Reply to Fox…'), { target: { value: 'Hello Fox' } });
    fireEvent.click(screen.getAllByRole('button', { name: 'Send' })[1]);
    expect(next[0].replies[0].replies[0]).toMatchObject({ author: 'Me', content: 'Hello Fox' });
  });
});

describe('local graph layout', () => {
  it('finds neighbours and keeps nodes inside the box', () => {
    const links = [{ source: 'a', target: 'b' }, { source: 'c', target: 'a' }];
    expect([...neighbors(links, 'a')].sort()).toEqual(['b', 'c']);
    const nodes: SimNode[] = ['a', 'b', 'c'].map((id) => ({ id, label: id, kind: 'task', x: 100, y: 100, vx: 0, vy: 0 }));
    for (let i = 0; i < 200; i++) layoutStep(nodes, links, 400, 300, 0.8);
    for (const n of nodes) { expect(n.x).toBeGreaterThanOrEqual(20); expect(n.x).toBeLessThanOrEqual(380); expect(n.y).toBeLessThanOrEqual(280); }
    expect(Math.hypot(nodes[0].x - nodes[1].x, nodes[0].y - nodes[1].y)).toBeGreaterThan(20);
  });
});

describe('events kit', () => {
  const ev: EventItem = { id: 'x', title: 'Tea, slowly', start: '2026-12-14T09:30', location: 'Greenhouse\; back door', category: 'Wellbeing' };
  it('builds a month grid that starts on Monday', () => {
    const g = monthGrid(2026, 11);
    expect(g).toHaveLength(42);
    expect(g[0].getDay()).toBe(1);
    expect(g.some((d) => d.getMonth() === 11 && d.getDate() === 1)).toBe(true);
  });
  it('writes an escaped .ics and a Google link', () => {
    const ics = toICS(ev);
    expect(ics).toContain('BEGIN:VEVENT');
    expect(ics).toContain('SUMMARY:Tea\\, slowly');
    expect(ics).toContain('LOCATION:Greenhouse\\; back door');
    expect(ics.split('\r\n').filter(Boolean).at(-1)).toBe('END:VCALENDAR');
    expect(googleCalendarUrl(ev)).toContain('action=TEMPLATE');
  });
  it('shows events in the month and the list', () => {
    const picked: string[] = [];
    render(<CalendarView events={[ev]} today={new Date(2026, 11, 10)} locale="en-GB" onSelect={(e) => picked.push(e.id)} />);
    fireEvent.click(screen.getByRole('button', { name: /Tea, slowly/ }));
    fireEvent.click(screen.getByRole('radio', { name: /List/ }));
    expect(screen.getByText('Tea, slowly')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Next month' }));
    expect(screen.getByText('Nothing planned this month.')).toBeTruthy();
    expect(picked).toEqual(['x']);
  });
});
