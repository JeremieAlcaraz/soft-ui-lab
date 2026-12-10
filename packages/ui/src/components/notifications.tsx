import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Check, CheckCheck, Coffee, Heart, Mail, Sparkles, Star, X } from 'lucide-react';
import { cn } from '../lib/cn';

export type NoticeIcon = 'heart' | 'star' | 'coffee' | 'sparkles';

export interface Notice {
  id: string;
  title: string;
  message: string;
  time: string;
  read?: boolean;
  icon?: NoticeIcon;
  /** "expand" shows more text and an action inline; "modal" asks the parent to open a dialog. */
  action?: 'expand' | 'modal';
  more?: string;
  actionLabel?: string;
}

const iconTone: Record<NoticeIcon, { tone: string; node: (cls: string) => ReactNode }> = {
  heart: { tone: 'red', node: (c) => <Heart className={cn(c, 'fill-current')} /> },
  star: { tone: 'orange', node: (c) => <Star className={cn(c, 'fill-current')} /> },
  coffee: { tone: 'orange', node: (c) => <Coffee className={c} /> },
  sparkles: { tone: 'violet', node: (c) => <Sparkles className={c} /> },
};

function NoticeBadge({ icon = 'sparkles', big }: { icon?: NoticeIcon; big?: boolean }) {
  const t = iconTone[icon];
  return (
    <span
      className={cn('grid shrink-0 place-items-center', big ? 'size-20 rotate-3 rounded-ui-2xl shadow-ui' : 'size-8 rounded-ui-pill')}
      style={{ background: `var(--ui-${t.tone}-bg)`, color: `var(--ui-${t.tone}-ink)` }}
    >
      {t.node(big ? 'size-10' : 'size-4')}
    </span>
  );
}

export interface NotificationInboxProps {
  notices: Notice[];
  onNoticesChange: (notices: Notice[]) => void;
  onOpenNotice?: (notice: Notice) => void;
  onAction?: (notice: Notice) => void;
  title?: string;
  emptyText?: string;
}

/** A mail button that wiggles while there is unread mail and opens a little notification popover. */
export function NotificationInbox({ notices, onNoticesChange, onOpenNotice, onAction, title = 'Notifications', emptyText = 'All quiet. Nothing new.' }: NotificationInboxProps) {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const unread = notices.filter((n) => !n.read).length;

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey); };
  }, [open]);

  const update = (fn: (n: Notice) => Notice | null) => onNoticesChange(notices.map(fn).filter((n): n is Notice => n !== null));

  const click = (n: Notice) => {
    update((x) => (x.id === n.id ? { ...x, read: true } : x));
    if (n.action === 'modal') { setOpen(false); onOpenNotice?.(n); }
    else if (n.action === 'expand') setExpanded((id) => (id === n.id ? null : n.id));
  };

  return (
    <div className="relative inline-block" ref={ref}>
      <motion.button
        type="button"
        aria-label={`${title}${unread ? `, ${unread} unread` : ''}`}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        animate={unread > 0 && !open && !reduce ? { rotate: [0, -12, 14, -10, 8, 0] } : { rotate: 0 }}
        transition={{ duration: 0.6, repeat: unread > 0 && !open ? Infinity : 0, repeatDelay: 3.5 }}
        className="group relative cursor-pointer rounded-ui-pill bg-surface p-2.5 shadow-ui transition hover:shadow-ui-hover"
      >
        <Mail className="size-6 text-body transition-colors group-hover:text-accent" strokeWidth={1.5} />
        <AnimatePresence>
          {unread > 0 && (
            <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="absolute -top-0.5 -right-0.5 grid min-w-5 place-items-center rounded-ui-pill border-2 border-surface bg-accent px-1 text-[10px] font-bold text-on-accent">
              {unread}
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 420, damping: 30 }}
            className="absolute right-0 z-30 mt-3 w-80 origin-top-right overflow-hidden rounded-ui-2xl border border-line bg-surface shadow-ui-pop"
          >
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <span className="text-sm font-semibold text-strong">{title}</span>
              {unread > 0 && (
                <button type="button" onClick={() => update((x) => ({ ...x, read: true }))} className="flex cursor-pointer items-center gap-1 rounded-ui px-2 py-1 text-xs text-accent transition hover:bg-accent-soft">
                  <CheckCheck className="size-3.5" /> Mark all read
                </button>
              )}
            </div>
            <ul className="max-h-96 overflow-y-auto p-1.5">
              <AnimatePresence initial={false}>
                {notices.map((n) => (
                  <motion.li key={n.id} layout exit={{ opacity: 0, x: 24, height: 0 }} className="group/item relative">
                    <div role="button" tabIndex={0} onClick={() => click(n)} onKeyDown={(e) => { if (e.key === 'Enter') click(n); }} className="flex cursor-pointer gap-3 rounded-ui-xl p-2.5 transition hover:bg-hover">
                      <NoticeBadge icon={n.icon} />
                      <div className="min-w-0 flex-1 pr-5">
                        <div className="flex items-center gap-1.5">
                          <span className={cn('truncate text-sm', n.read ? 'text-body' : 'font-semibold text-strong')}>{n.title}</span>
                          {!n.read && <span className="size-1.5 shrink-0 rounded-full bg-accent" />}
                        </div>
                        <p className="text-xs leading-relaxed text-muted">{n.message}</p>
                        <span className="text-[10px] text-faint">{n.time}</span>
                        <AnimatePresence>
                          {expanded === n.id && n.more && (
                            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                              <p className="mt-2 text-xs text-body">{n.more}</p>
                              {n.actionLabel && (
                                <button type="button" onClick={(e) => { e.stopPropagation(); onAction?.(n); setExpanded(null); }} className="mt-2 cursor-pointer rounded-ui-pill bg-accent px-3 py-1 text-xs font-medium text-on-accent transition hover:opacity-90">
                                  {n.actionLabel}
                                </button>
                              )}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>
                    <button type="button" aria-label={`Dismiss ${n.title}`} onClick={() => update((x) => (x.id === n.id ? null : x))} className="absolute top-2 right-2 cursor-pointer rounded-ui-pill p-1 text-faint opacity-0 transition group-hover/item:opacity-100 hover:bg-hover hover:text-ink focus:opacity-100">
                      <X className="size-3.5" />
                    </button>
                  </motion.li>
                ))}
              </AnimatePresence>
              {notices.length === 0 && <li className="px-4 py-10 text-center text-sm text-muted">{emptyText}</li>}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export interface NotificationModalProps {
  notice: Notice | null;
  onClose: () => void;
  confirmLabel?: string;
}

/** A soft dialog for a single notification. */
export function NotificationModal({ notice, onClose, confirmLabel = 'Keep this note' }: NotificationModalProps) {
  useEffect(() => {
    if (!notice) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [notice, onClose]);
  return (
    <AnimatePresence>
      {notice && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="fixed inset-0 z-50 flex items-center justify-center bg-scrim p-4 backdrop-blur-sm">
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={notice.title}
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 350 }}
            onClick={(e) => e.stopPropagation()}
            className="relative flex w-full max-w-[340px] flex-col items-center rounded-ui-2xl border border-line bg-surface p-8 text-center shadow-ui-pop"
          >
            <button type="button" onClick={onClose} aria-label="Close" className="absolute top-4 right-4 cursor-pointer rounded-ui-pill p-2 text-faint transition hover:bg-hover hover:text-ink">
              <X className="size-5" />
            </button>
            <div className="mb-6"><NoticeBadge icon={notice.icon} big /></div>
            <h2 className="mb-2 text-2xl font-bold tracking-tight text-strong">{notice.title}</h2>
            <p className="mb-8 leading-relaxed text-balance text-muted">{notice.more ?? notice.message}</p>
            <button type="button" onClick={onClose} className="w-full cursor-pointer rounded-ui-xl bg-accent px-6 py-3.5 font-medium text-on-accent shadow-ui transition hover:-translate-y-0.5 hover:shadow-ui-hover active:translate-y-0">
              {confirmLabel}
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Tiny toast state: `show(text)` displays it, then it fades after `ms`. */
export function useToast(ms = 2600) {
  const [message, setMessage] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const show = useCallback((text: string) => {
    setMessage(text);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMessage(null), ms);
  }, [ms]);
  useEffect(() => () => clearTimeout(timer.current), []);
  return { message, show };
}

/** A floating pill toast at the bottom of the screen. */
export function Toast({ message }: { message: string | null }) {
  return (
    <AnimatePresence>
      {message && (
        <motion.div
          role="status"
          initial={{ opacity: 0, y: 40, scale: 0.9, x: '-50%' }}
          animate={{ opacity: 1, y: 0, scale: 1, x: '-50%' }}
          exit={{ opacity: 0, y: 20, scale: 0.9, x: '-50%' }}
          transition={{ type: 'spring', damping: 22, stiffness: 400 }}
          className="fixed bottom-10 left-1/2 z-[70] flex items-center gap-2.5 rounded-ui-pill bg-strong px-5 py-3 text-sm font-medium text-canvas shadow-ui-pop"
        >
          <span className="grid size-5 place-items-center rounded-full bg-accent text-on-accent"><Check className="size-3.5" strokeWidth={3} /></span>
          <span>{message}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
