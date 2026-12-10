import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { BookOpen, FlaskConical, Layers, LayoutGrid, Menu, Search, X } from 'lucide-react';
import { CommandPalette, RegisterProvider, type CommandItem } from '@soft-ui-lab/ui';
import { RegisterSwitcher, ThemeSwitcher, useRegisterChoice, useTheme } from '../theme';
import { Link, navigate, usePath } from './router';
import { allCategories, allPages } from './extras';
import { normalize, pagePath } from './routes';

const sectionIcon = { foundations: Layers, components: BookOpen, lab: FlaskConical } as const;
const sectionTone = { foundations: 'teal', components: 'blue', lab: 'violet' } as const;

function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5">
      <span className="grid size-7 place-items-center rounded-ui-lg bg-accent text-on-accent shadow-ui">
        <svg viewBox="0 0 16 16" className="size-3.5" fill="currentColor" aria-hidden><circle cx="8" cy="8" r="3.2" /><circle cx="8" cy="8" r="6.4" fill="none" stroke="currentColor" strokeWidth="1.3" opacity=".55" /></svg>
      </span>
      <span className="font-display text-[17px] font-[var(--ui-display-weight)] tracking-[var(--ui-display-tracking)] text-strong">Soft UI Lab</span>
    </Link>
  );
}

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const path = normalize(usePath());
  return (
    <nav aria-label="Components" className="space-y-6 text-sm">
      <Link to="/components/" onClick={onNavigate} aria-current={path === '/components/' ? 'page' : undefined} className={`flex items-center gap-2 rounded-ui-lg px-2.5 py-1.5 font-medium transition ${path === '/components/' ? 'bg-accent-soft text-accent-ink' : 'text-strong hover:bg-hover'}`}><LayoutGrid className="size-4" aria-hidden /> All components</Link>
      {(['foundations', 'components', 'lab'] as const).map((section) => {
        const cats = allCategories.filter((c) => c.section === section);
        if (!cats.length) return null;
        const Icon = sectionIcon[section];
        return (
          <div key={section}>
            <p className="mb-2 flex items-center gap-2 text-[11px] font-semibold tracking-[0.14em] text-faint uppercase"><Icon className="size-3.5" aria-hidden />{section === 'lab' ? 'Lab' : section === 'foundations' ? 'Foundations' : 'Components'}</p>
            {cats.map((c) => {
              const list = allPages.filter((p) => p.category === c.id);
              return (
                <div key={c.id} className="mb-4">
                  {section !== 'foundations' && <p className="mb-1 px-2.5 text-xs font-semibold text-muted">{c.label}</p>}
                  <ul>
                    {list.map((p) => {
                      const to = pagePath(p);
                      const on = to === path;
                      return (
                        <li key={p.slug}>
                          <Link to={to} onClick={onNavigate} aria-current={on ? 'page' : undefined} className={`block rounded-ui-lg px-2.5 py-1.5 transition ${on ? 'bg-accent-soft font-medium text-accent-ink' : 'text-body hover:bg-hover hover:text-ink'}`}>{p.title}</Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>
        );
      })}
    </nav>
  );
}

const searchItems: CommandItem[] = allPages.map((p) => {
  const c = allCategories.find((x) => x.id === p.category)!;
  return { id: pagePath(p), title: p.title, description: p.summary, kind: c.section === 'lab' ? 'lab' : c.label.toLowerCase(), tone: sectionTone[c.section], keywords: [c.label, p.slug] };
});

const RegisterCtl = createContext<{ value: 'calm' | 'expressive'; set: (r: 'calm' | 'expressive') => void }>({ value: 'calm', set: () => {} });
export const useRegisterCtl = () => useContext(RegisterCtl);

export function Layout({ children, sidebar = true }: { children: ReactNode; sidebar?: boolean }) {
  const [theme, setTheme] = useTheme();
  const [register, setRegister] = useRegisterChoice();
  const [search, setSearch] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const path = usePath();
  useEffect(() => setDrawer(false), [path]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setSearch((v) => !v); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  return (
    <div className="min-h-screen">
      <a href="#content" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-ui focus:bg-surface focus:px-3 focus:py-2 focus:shadow-ui-pop">Skip to content</a>
      <header className="sticky top-0 z-30 border-b border-line bg-canvas/80 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-7xl items-center gap-3 px-5">
          {sidebar && <button type="button" aria-label="Open the menu" onClick={() => setDrawer(true)} className="-ml-1.5 grid size-9 cursor-pointer place-items-center rounded-ui-lg text-muted transition hover:bg-hover lg:hidden"><Menu className="size-5" /></button>}
          <Logo />
          <nav aria-label="Main" className="ml-4 hidden items-center gap-1 text-sm md:flex">
            <Link to="/foundations/tokens/" className="rounded-ui-lg px-2.5 py-1.5 text-body transition hover:bg-hover hover:text-ink">Foundations</Link>
            <Link to="/components/" className="rounded-ui-lg px-2.5 py-1.5 text-body transition hover:bg-hover hover:text-ink">Components</Link>
            <Link to="/lab/cat-chat/" className="rounded-ui-lg px-2.5 py-1.5 text-body transition hover:bg-hover hover:text-ink">Lab</Link>
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <button type="button" onClick={() => setSearch(true)} className="hidden h-8 w-52 cursor-pointer items-center gap-2 rounded-ui-lg border border-line bg-surface px-2.5 text-xs text-muted shadow-ui transition hover:text-ink sm:flex">
              <Search className="size-3.5" aria-hidden /><span className="flex-1 text-left">Search components</span><kbd className="rounded-ui-sm bg-surface-2 px-1.5 font-mono text-[10px]">⌘K</kbd>
            </button>
            <button type="button" aria-label="Search components" onClick={() => setSearch(true)} className="grid size-8 cursor-pointer place-items-center rounded-ui-lg text-muted transition hover:bg-hover sm:hidden"><Search className="size-4" /></button>
            <span className="hidden md:inline-flex"><RegisterSwitcher value={register} onChange={setRegister} /></span>
            <ThemeSwitcher theme={theme} onChange={setTheme} />
            <a href="https://github.com/JeremieAlcaraz/soft-ui-lab" aria-label="Source on GitHub" className="hidden size-8 place-items-center rounded-ui-lg text-muted transition hover:bg-hover hover:text-ink sm:grid"><svg viewBox="0 0 16 16" className="size-4" fill="currentColor" aria-hidden><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38v-1.34c-2.23.48-2.7-1.07-2.7-1.07-.36-.92-.89-1.17-.89-1.17-.73-.5.06-.49.06-.49.8.06 1.23.83 1.23.83.72 1.22 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.65-.89-3.65-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.66 3.95.29.25.54.73.54 1.48v2.2c0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" /></svg></a>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-7xl gap-10 px-5">
        {sidebar && (
          <aside className="sticky top-14 hidden h-[calc(100vh-3.5rem)] w-56 shrink-0 overflow-y-auto py-8 pr-2 lg:block">
            <Sidebar />
          </aside>
        )}
        <main id="content" className="min-w-0 flex-1 pt-10 pb-24"><RegisterCtl.Provider value={{ value: register, set: setRegister }}><RegisterProvider value={register}>{children}</RegisterProvider></RegisterCtl.Provider></main>
      </div>

      {drawer && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="absolute inset-0 bg-scrim" onClick={() => setDrawer(false)} />
          <div className="absolute inset-y-0 left-0 w-72 overflow-y-auto bg-canvas p-5 shadow-ui-pop">
            <div className="mb-6 flex items-center justify-between"><Logo /><button type="button" aria-label="Close the menu" onClick={() => setDrawer(false)} className="grid size-8 cursor-pointer place-items-center rounded-ui-lg text-muted hover:bg-hover"><X className="size-4" /></button></div>
            <Sidebar onNavigate={() => setDrawer(false)} />
          </div>
        </div>
      )}

      <CommandPalette open={search} onOpenChange={setSearch} items={searchItems} placeholder="Search components…" onSelect={(it) => { setSearch(false); navigate(it.id); }} />

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-5 py-6 text-xs text-muted">
          <span>Soft UI Lab · MIT</span>
          <span>React 19 · Tailwind CSS v4 · Motion</span>
        </div>
      </footer>
    </div>
  );
}
