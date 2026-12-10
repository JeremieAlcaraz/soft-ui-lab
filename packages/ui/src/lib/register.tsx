import { createContext, useContext, type ReactNode } from 'react';

/** Calm follows the charter (neutrals and one accent); expressive keeps the playful tints. */
export type Register = 'calm' | 'expressive';
export type Trio = { bg: string; edge: string; ink: string };

const RegisterContext = createContext<Register>('calm');

/** Sets the register for every component below. Calm by default. */
export function RegisterProvider({ value, children }: { value: Register; children: ReactNode }) {
  return <RegisterContext.Provider value={value}>{children}</RegisterContext.Provider>;
}

/** The register to use: the prop when given, else the nearest provider, else calm. */
export const useRegister = (prop?: Register): Register => prop ?? useContext(RegisterContext);

/** The accent as a trio, for calm variants. */
export const accentTrio: Trio = { bg: 'var(--ui-accent-soft)', edge: 'color-mix(in oklab, var(--ui-accent) 40%, var(--ui-surface))', ink: 'var(--ui-accent-ink)' };

/** A semantic trio when expressive, the accent when calm. */
export const toneTrio = (tone: string, register: Register): Trio =>
  register === 'calm' ? accentTrio : { bg: `var(--ui-${tone}-bg)`, edge: `var(--ui-${tone}-edge)`, ink: `var(--ui-${tone}-ink)` };

/** A step on an accent ramp (0 lightest to 1 deepest), for calm tiers. */
export const accentStep = (t: number): Trio => {
  const k = Math.round(18 + t * 62);
  return { bg: `color-mix(in oklab, var(--ui-accent) ${Math.round(k / 2)}%, var(--ui-surface))`, edge: `color-mix(in oklab, var(--ui-accent) ${k}%, var(--ui-surface))`, ink: `color-mix(in oklab, var(--ui-accent-ink) ${70 + Math.round(t * 30)}%, var(--ui-strong))` };
};
