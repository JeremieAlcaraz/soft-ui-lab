import { useId, useState } from 'react';
import { motion } from 'motion/react';
import { cn } from '../lib/cn';

export interface SoftSwitchProps {
  label: string;
  description?: string;
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  className?: string;
}

/** An accessible switch with a springy thumb, laid out as a labelled row. */
export function SoftSwitch({ label, description, checked, defaultChecked = false, onCheckedChange, disabled, className }: SoftSwitchProps) {
  const [inner, setInner] = useState(defaultChecked);
  const isOn = checked ?? inner;
  const id = useId();

  const toggle = () => {
    if (disabled) return;
    const next = !isOn;
    if (checked === undefined) setInner(next);
    onCheckedChange?.(next);
  };

  return (
    <div className={cn('flex items-center justify-between gap-4 rounded-ui-xl bg-surface p-4 shadow-ui', disabled && 'opacity-50', className)}>
      <div className="min-w-0">
        <label htmlFor={id} className="block cursor-pointer text-sm font-medium text-ink">{label}</label>
        {description && <p className="mt-0.5 text-xs text-muted">{description}</p>}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={isOn}
        disabled={disabled}
        onClick={toggle}
        className={cn(
          'relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-ui-pill p-0.5 transition-colors duration-300 ease-ui',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed',
          isOn ? 'bg-accent' : 'bg-line-strong',
        )}
      >
        <motion.span
          aria-hidden
          layout
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
          className={cn('block size-6 rounded-ui-pill bg-surface shadow-ui-hover', isOn ? 'ml-auto' : 'ml-0')}
        />
      </button>
    </div>
  );
}
