import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { BeforeAfterSlider, formatTime, GlassDialog, SoftAccordion, TooltipTerm, VerticalStepper } from '../packages/ui/src/components/content-kit';
import { SentimentPoll } from '../packages/ui/src/components/feedback-kit';
import { breathAt, GratitudeSky, moonPath, moonPhase, starPosition, TeaTimer } from '../packages/ui/src/components/wellbeing-kit';

describe('moonPhase', () => {
  it('names known full and new moons', () => {
    expect(moonPhase(new Date(Date.UTC(2024, 3, 23, 23, 49))).name).toBe('Full moon');
    expect(moonPhase(new Date(Date.UTC(2024, 3, 8, 18, 21))).name).toBe('New moon');
    expect(moonPhase(new Date(Date.UTC(2024, 3, 23, 23, 49))).illumination).toBeGreaterThan(0.99);
  });
  it('draws a closed path inside the disc', () => {
    const d = moonPath(0.3, 40);
    expect(d.startsWith('M40 0')).toBe(true);
    expect(d.endsWith('Z')).toBe(true);
  });
});

describe('breathAt', () => {
  const box = { inhale: 4, hold: 4, exhale: 4, rest: 4 };
  it('walks through the phases and loops', () => {
    expect(breathAt(box, 0)).toEqual({ phase: 'inhale', left: 4 });
    expect(breathAt(box, 5).phase).toBe('hold');
    expect(breathAt(box, 9).phase).toBe('exhale');
    expect(breathAt(box, 13).phase).toBe('rest');
    expect(breathAt(box, 16).phase).toBe('inhale');
  });
  it('skips empty phases', () => {
    expect(breathAt({ inhale: 2, exhale: 2 }, 2.5).phase).toBe('exhale');
  });
});

describe('small helpers', () => {
  it('formats time and places stars inside the sky', () => {
    expect(formatTime(75)).toBe('1:15');
    for (const id of ['a', 'tea', '123456']) {
      const p = starPosition(id);
      expect(p.x).toBeGreaterThanOrEqual(6); expect(p.x).toBeLessThanOrEqual(94);
      expect(p.y).toBeGreaterThanOrEqual(10); expect(p.y).toBeLessThanOrEqual(70);
      expect(starPosition(id)).toEqual(p);
    }
  });
});

describe('content kit', () => {
  it('accordion opens one row at a time', () => {
    render(<SoftAccordion items={[{ id: 'a', title: 'One', content: 'First' }, { id: 'b', title: 'Two', content: 'Second' }]} />);
    const one = screen.getByRole('button', { name: 'One' });
    fireEvent.click(one);
    expect(one.getAttribute('aria-expanded')).toBe('true');
    fireEvent.click(screen.getByRole('button', { name: 'Two' }));
    expect(one.getAttribute('aria-expanded')).toBe('false');
  });
  it('stepper marks the current step', () => {
    render(<VerticalStepper current={1} steps={[{ title: 'A' }, { title: 'B' }, { title: 'C' }]} />);
    expect(screen.getAllByRole('listitem')[1].getAttribute('aria-current')).toBe('step');
  });
  it('dialog closes on Escape', () => {
    let open = true;
    render(<GlassDialog open onClose={() => { open = false; }} title="Pause">Body</GlassDialog>);
    expect(screen.getByRole('dialog', { name: 'Pause' })).toBeTruthy();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(open).toBe(false);
  });
  it('tooltip term shows its definition on focus', () => {
    render(<TooltipTerm term="kerning">Space between letters.</TooltipTerm>);
    fireEvent.focus(screen.getByRole('button', { name: 'kerning' }));
    expect(screen.getByRole('tooltip').textContent).toBe('Space between letters.');
  });
  it('before/after split is a labelled range', () => {
    render(<BeforeAfterSlider before={<span />} after={<span />} />);
    const r = screen.getByRole('slider', { name: 'Before and After split' }) as HTMLInputElement;
    fireEvent.change(r, { target: { value: '30' } });
    expect(r.value).toBe('30');
  });
});

describe('feedback and wellbeing kits', () => {
  it('poll behaves as a radio group', () => {
    render(<SentimentPoll />);
    const r = screen.getByRole('radio', { name: 'Curious' });
    fireEvent.click(r);
    expect(r.getAttribute('aria-checked')).toBe('true');
    expect(screen.getByRole('status').textContent).toBe('Thank you!');
  });
  it('tea timer switches tea', () => {
    render(<TeaTimer />);
    expect(screen.getByRole('timer').textContent).toBe('2:00');
    fireEvent.click(screen.getByRole('radio', { name: 'Herbal' }));
    expect(screen.getByRole('timer').textContent).toBe('6:00');
  });
  it('gratitude sky adds a star', () => {
    const added: string[] = [];
    render(<GratitudeSky stars={[{ id: '1', text: 'Tea' }]} onAdd={(t) => added.push(t)} />);
    expect(screen.getByRole('button', { name: 'Tea' })).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Small joy'), { target: { value: 'Sun' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add a star' }));
    expect(added).toEqual(['Sun']);
  });
});
