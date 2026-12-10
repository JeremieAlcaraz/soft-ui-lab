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
