import { BookOpen, CalendarDays, ShoppingBag } from 'lucide-react';
import type { CommandItem, EnvelopeMessage, MarginNote } from '@soft-ui-lab/ui';

export const commands: CommandItem[] = [
  { id: '1', kind: 'blog', tone: 'violet', icon: <BookOpen className="size-4" />, title: 'Designing for slow mornings', description: 'Why calm interfaces keep people longer than loud ones.' },
  { id: '2', kind: 'blog', tone: 'violet', icon: <BookOpen className="size-4" />, title: 'A gentle guide to motion', description: 'Springs, delays and the art of not overdoing it.' },
  { id: '3', kind: 'shop', tone: 'orange', icon: <ShoppingBag className="size-4" />, title: 'Linen notebook, A5', description: 'Dotted pages, lay-flat binding.', meta: '€18' },
  { id: '4', kind: 'shop', tone: 'orange', icon: <ShoppingBag className="size-4" />, title: 'Ceramic mug, sage', description: 'Hand-glazed, 300 ml.', meta: '€24' },
  { id: '5', kind: 'event', tone: 'teal', icon: <CalendarDays className="size-4" />, title: 'Quiet writing club', description: 'Two hours of focused writing, online.', meta: 'Jan 14' },
  { id: '6', kind: 'event', tone: 'teal', icon: <CalendarDays className="size-4" />, title: 'Intro to design tokens', description: 'A hands-on workshop.', meta: 'Feb 3' },
  { id: '7', kind: 'blog', tone: 'violet', icon: <BookOpen className="size-4" />, title: 'Colour without shouting', description: 'Building a palette from opacity alone.' },
];

export const messages: EnvelopeMessage[] = [
  { id: '1', sender: 'Mittens', subject: 'Emergency!', preview: 'The food bowl is half empty. Please advise immediately.', time: '10:42', unread: true },
  { id: '2', sender: 'Whiskers', subject: 'Laser pointer meeting', preview: 'We need to discuss the elusive red dot. It is getting out of hand.', time: 'Yesterday', unread: true },
  { id: '3', sender: 'Luna', subject: 'Nap spot ratings', preview: 'A comprehensive tier list of the sunbeams in the living room.', time: 'Tue' },
];

export const notes: MarginNote[] = [
  {
    id: 'n1',
    author: 'Ada',
    exact: 'choosing to do less, but with full presence',
    prefix: 'nd a case for intention. It is ',
    suffix: '.',
    body: 'This is the line I keep coming back to.',
    createdAt: '2026-12-02T09:12:00.000Z',
  },
];

/** Original sample text for the reader demo. */
export const chapters = [
  {
    id: 'morning',
    title: 'The quiet hour',
    epigraph: 'Some mornings ask for nothing but attention.',
    pages: [
      'The kettle was the first to wake. It ticked as it warmed, a small patient clock, while the window turned from ink to grey and then, very slowly, to the colour of weak tea.\n\nNell sat with her hands around an empty cup and did not hurry it. There was a list on the table, written the night before in a confident hand, and she let it lie face down. The list could wait. The light could not.\n\nOutside, the street was still deciding whether to begin. A bicycle went by with a basket of bread. Somewhere a radio murmured the weather to nobody in particular.',
      'When the water finally sang, she poured it over the leaves and watched them unfurl, the way you watch a cat stretch: with the sense that something private is happening and you have been allowed to see it.\n\n*Begin where you are. The rest will find you.*\n\nShe turned the list over. Three lines. Only three. Last night they had looked like a mountain; this morning they looked like a path.',
    ],
  },
  {
    id: 'garden',
    title: 'Small green things',
    pages: [
      'The garden was mostly an argument between mint and everything else. Mint was winning. Nell knelt in the damp and pulled a handful loose, and the smell rose up around her like a held breath let go.\n\nShe had read that gardens teach patience, but that was not quite right. Gardens taught attention, and patience was what attention looked like from the outside.\n\nA snail crossed the flagstone with the unbothered dignity of someone who has never once been late, because they have never once promised to be anywhere.',
      'By noon the bed was clear and the mint was in a pot by the door, sulking. She would forgive it by evening. She always did.\n\nShe went inside, washed the soil from her hands, and wrote a fourth line at the bottom of the list: *notice something green*. Then she crossed it out, because it was already done.',
    ],
  },
];
