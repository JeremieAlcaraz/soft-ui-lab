import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import { CommentThread, GratitudeSky, Hourglass, PodcastMiniPlayer, RegisterProvider, accentStep, toneTrio, useRegister } from '../packages/ui/src';

function Probe({ prop }: { prop?: 'calm' | 'expressive' }) { return <span>{useRegister(prop)}</span>; }

describe('register', () => {
  it('is calm by default, follows the provider, and a prop wins', () => {
    expect(render(<Probe />).container.textContent).toBe('calm');
    expect(render(<RegisterProvider value="expressive"><Probe /></RegisterProvider>).container.textContent).toBe('expressive');
    expect(render(<RegisterProvider value="expressive"><Probe prop="calm" /></RegisterProvider>).container.textContent).toBe('calm');
  });
  it('maps tones to the accent when calm', () => {
    expect(toneTrio('orange', 'calm').ink).toBe('var(--ui-accent-ink)');
    expect(toneTrio('orange', 'expressive').ink).toBe('var(--ui-orange-ink)');
    expect(accentStep(0).edge).not.toBe(accentStep(1).edge);
  });
  it('drops semantic fills in calm variants and keeps them when expressive', () => {
    const html = (r: 'calm' | 'expressive') => render(
      <RegisterProvider value={r}>
        <GratitudeSky stars={[{ id: 's', text: 'Tea' }]} onAdd={() => {}} />
        <Hourglass value={40} />
        <PodcastMiniPlayer title="Ep" />
        <CommentThread comments={[{ id: 'a', author: 'Ann', time: 'now', content: 'Hi', likes: 0, replies: [], tone: 'red' }]} onCommentsChange={() => {}} />
      </RegisterProvider>,
    ).container.innerHTML;
    const calm = html('calm');
    expect(calm.match(/--ui-(indigo|orange|red)-[a-z]+/g) ?? []).toEqual([]);
    expect(html('expressive')).toMatch(/--ui-indigo-bg/);
  });
});
