# Soft UI Lab

Small, gentle React components that share one design language.

**Live gallery: [ui.jeremiealcaraz.com](https://ui.jeremiealcaraz.com)**

Every component reads the same `--ui-*` CSS variables and nothing else, so a whole interface changes look by switching one attribute:

```html
<html data-theme="light">  <!-- or "dark", or "soft" -->
```

## What is inside

| Package | What it is |
| --- | --- |
| `packages/tokens` | The design tokens (`tokens.css`) and a Tailwind CSS v4 bridge (`theme.css`) that exposes them as utilities: `bg-surface`, `text-ink`, `rounded-ui-xl`, `shadow-ui-pop`… |
| `packages/ui` | The components, built with React 19 and Motion. No hard-coded colours (a test enforces it). |
| `apps/site` | The gallery, with a light / dark / soft switcher. |
| `registry.json` | A [shadcn](https://ui.shadcn.com/docs/registry) registry, built into `apps/site/public/r/`. |

### Themes

- **Light / Dark**: neutral and precise. An ink scale made from one hue at several opacities, a single blue accent, hairline shadows, Inter.
- **Soft**: warm paper, ink-blue text, peach / sage / lavender / honey accents, Instrument Serif for display text, rounder shapes, tinted shadows.

A theme only redefines variables. To make your own, copy the `[data-theme="soft"]` block in `packages/tokens/src/tokens.css` and change the values.

### Components

| Component | Description |
| --- | --- |
| `ReactionPill` | A trigger that blooms into a springy row of emoji reactions, plus counters. |
| `SoftSwitch` | An accessible switch row with a springy thumb. |
| `GlassCard` | A frosted card with a soft coloured glow. |
| `CommandPalette` | A keyboard-first search dialog with tinted kind badges. |
| `PawEnvelope` | An envelope with a peeking cat paw that opens into a small inbox. |
| `FloatingToc` | A dock of heading bars with reading progress that expands into a pinnable menu. |
| `ReaderModal` | A calm reading modal with chapters, pages, paper tones, type size and serif / sans. |
| `HeartBurst` | A like button whose heart pops into sparks and floating hearts. |
| `HeartScroll` | Reading progress as a heart filling with a waving liquid. |
| `LevelHeart`, `AvatarWithHeart` | A tiered level badge and an avatar with a slowly turning halo. |
| `NotificationInbox`, `NotificationModal`, `Toast` | A wiggling inbox popover, a notification dialog and a toast. |
| `PopDropdown`, `FilterChips`, `SortList` | Playful dropdown pills with hard tinted shadows. |
| `CatAvatar`, `CatChat` | A peeking cat whose eyes follow the cursor, with a pluggable mini chat. |
| `AmbiencePlayer` | Rain, birds or fireplace sounds generated with the Web Audio API. |
| `Callout`, `Pill`, `StatGrid`, `BentoGrid`, `CircularProgress`, `Timeline`, `Quote`, `Rating` | Document atoms for calm long-form pages. |
| `MarginNotes` | Select text, leave a note, find it again in the margin (text-quote anchoring). |

## Use

```sh
pnpm install
pnpm dev         # gallery on http://localhost:5190
pnpm check       # typecheck, tests, registry and production build
```

In your own app with Tailwind CSS v4:

```css
@import "tailwindcss";
@import "@soft-ui-lab/tokens";
@source "../node_modules/@soft-ui-lab/ui/src";
```

```tsx
import { ReactionPill } from '@soft-ui-lab/ui';

<ReactionPill onReact={(emoji) => console.log(emoji)} />
```

Or copy a single component with the shadcn CLI:

```sh
npx shadcn add https://ui.jeremiealcaraz.com/r/soft-ui-tokens.json
npx shadcn add https://ui.jeremiealcaraz.com/r/reaction-pill.json
```

## License

MIT
