# Soft UI Lab

Small, gentle React components that share one design language.

**Docs and live demos: [ui.jeremiealcaraz.com](https://ui.jeremiealcaraz.com)**: one page per component, with a preview, the code, the install command and the props, plus an All components gallery with instant search, filters and favourites. Every component has a **Copy for AI** button that copies a ready-to-paste prompt for a coding agent (source URL, install command, usage, props).

![The docs site in the light, dark and soft themes](docs/media/themes.webp)

<table>
  <tr>
    <td><img src="docs/media/heart-burst.gif" alt="HeartBurst: the heart pops into sparks and floating hearts" width="100%"></td>
    <td><img src="docs/media/notifications.gif" alt="NotificationInbox: popover, inline action and toast" width="100%"></td>
    <td><img src="docs/media/cat-chat.gif" alt="CatChat: the cat follows the cursor and answers" width="100%"></td>
  </tr>
  <tr>
    <td><img src="docs/media/soft-reader.webp" alt="ReaderModal in the soft theme" width="100%"></td>
    <td><img src="docs/media/dark-palette.webp" alt="CommandPalette in the dark theme" width="100%"></td>
    <td><img src="docs/media/light-envelope.webp" alt="PawEnvelope opened into a little inbox" width="100%"></td>
  </tr>
  <tr>
    <td colspan="2"><img src="docs/media/soft-document-atoms.webp" alt="Document atoms in the soft theme" width="100%"></td>
    <td><img src="docs/media/dark-level-heart.webp" alt="LevelHeart and AvatarWithHeart in the dark theme" width="100%"></td>
  </tr>
  <tr>
    <td><img src="docs/media/wellbeing-bloom.gif" alt="BreathingCircle and PomodoroPetals blooming" width="100%"></td>
    <td><img src="docs/media/light-comment-thread.webp" alt="CommentThread with nested pastel replies" width="100%"></td>
    <td><img src="docs/media/dark-local-graph.webp" alt="LocalGraph in the dark theme" width="100%"></td>
  </tr>
  <tr>
    <td colspan="2"><img src="docs/media/soft-events.webp" alt="EventCard and CalendarView in the soft theme" width="100%"></td>
    <td><img src="docs/media/dark-content-kit.webp" alt="Content kit: before and after, stepper, badges, accordion, mini player" width="100%"></td>
  </tr>
</table>

Every component reads the same `--ui-*` CSS variables and nothing else, so a whole interface changes look by switching one attribute:

```html
<html data-theme="light">  <!-- or "dark", or "soft" -->
```

## What is inside

| Package | What it is |
| --- | --- |
| `packages/tokens` | The design tokens (`tokens.css`) and a Tailwind CSS v4 bridge (`theme.css`) that exposes them as utilities: `bg-surface`, `text-ink`, `rounded-ui-xl`, `shadow-ui-pop`… |
| `packages/ui` | The components, built with React 19 and Motion. No hard-coded colours (a test enforces it). |
| `apps/site` | The docs site: Foundations, Components by use, and a Lab of playful pieces. Each page is pre-rendered for clean URLs. |
| `registry.json` | A [shadcn](https://ui.shadcn.com/docs/registry) registry, built into `apps/site/public/r/`. |

### Themes

- **Light / Dark**: neutral and precise. An ink scale made from one hue at several opacities, a single blue accent, hairline shadows, Inter.
- **Soft**: warm paper, ink-blue text, peach / sage / lavender / honey accents, Instrument Serif for display text, rounder shapes, tinted shadows.

### Calm and expressive

Components that use colour for fun (comment cards, filter pills, level hearts, event covers, the gratitude sky…) come in two registers. **Calm** is the default and sticks to neutrals and the accent. **Expressive** keeps the tinted, playful look. Pick one per component with `register="calm" | "expressive"`, or for a whole tree:

```tsx
<RegisterProvider value="expressive">…</RegisterProvider>
```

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
| `MagneticButton`, `TiltCard`, `ConfettiButton`, `SpotlightReveal`, `TypewriterText`, `WaveDivider` | Motion kit: pointer-aware buttons and cards, confetti, a frosted reveal, typing text, drifting waves. |
| `Skeleton`, `SkeletonCard`, `TypingIndicator`, `HoldButton`, `Hourglass`, `SentimentPoll`, `MoodSlider`, `ReadingProgressBar` | Feedback kit: loading, hold-to-confirm, progress, a one-tap poll and a colour-shifting mood slider. |
| `BeforeAfterSlider`, `VerticalStepper`, `SoftBadge`, `TooltipTerm`, `SoftAccordion`, `GlassDialog`, `PodcastMiniPlayer` | Content kit for articles and product pages. |
| `BreathingCircle`, `PomodoroPetals`, `GratitudeSky`, `WorryShredder`, `KintsugiCard`, `TeaTimer` | Wellbeing kit: small calm tools for breathing, focus and kindness. |
| `CommentThread`, `ReplyBox` | Nested pastel comment cards with likes, inline replies and a pluggable reply drafter. |
| `LocalGraph` | A draggable, zoomable graph around one project, with a small built-in force layout. |
| `EventCard`, `CalendarView`, `AddToCalendar`, `ShareButton`, `HandDrawn*` | Events kit: cards, a month and list calendar, .ics export and hand-drawn marks. |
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
