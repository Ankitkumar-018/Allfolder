import { useEffect, useMemo, useState } from 'react';
import { MotionConfig, AnimatePresence, motion } from 'motion/react';
import { NavLink, Outlet, Link, useLocation } from 'react-router-dom';
import { BarChart3, BookOpen, Search, ClipboardCheck, Database, Dumbbell, LayoutDashboard, Library, Menu, Moon, Sun, X, CaseSensitive } from 'lucide-react';
import { useTheme } from '@/lib/theme';
import { readStorage, writeStorage } from '@/lib/storage';
import { courseOfLessonId, type CourseId } from '@/curriculum';
import { useProgress } from '@/progress/ProgressContext';
import { continueStep, overallProgress } from '@/progress/storage';
import { computeXp, levelInfo, streakInfo } from '@/progress/gamification';
import { CommandPalette } from './CommandPalette';
import { RewardToasts } from './Rewards';
import { StreakChip } from './journey';

const FONT_SIZES = [100, 108, 116];

function useFontSize() {
  const [size, setSize] = useState(() => {
    const n = Number(readStorage('sqla.fontsize'));
    return FONT_SIZES.includes(n) ? n : 100;
  });
  useEffect(() => {
    document.documentElement.style.setProperty('--ui-font-size', `${size}%`);
    writeStorage('sqla.fontsize', String(size));
  }, [size]);
  return [size, () => setSize((s) => FONT_SIZES[(FONT_SIZES.indexOf(s) + 1) % FONT_SIZES.length])] as const;
}

const pillClass = (active: boolean) => `relative isolate flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${active ? 'text-indigo-700 dark:text-indigo-200' : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'}`;
const Pill = () => <motion.span layoutId="nav-pill" transition={{ type: 'spring', stiffness: 440, damping: 36 }} className="absolute inset-0 -z-10 rounded-lg bg-indigo-100/80 dark:bg-indigo-400/15" aria-hidden />;

/** Which course the current route belongs to, so the header bar tracks the right progress. */
function routeCourse(pathname: string): CourseId {
  const m = pathname.match(/^\/learn\/([^/]+)/);
  return m ? courseOfLessonId(m[1]) : 'sql';
}

export function AppLayout() {
  const { theme, toggle } = useTheme();
  const { progress } = useProgress();
  const [menu, setMenu] = useState(false);
  const { pathname } = useLocation();
  const learnTo = continueStep(progress).path;
  const [palette, setPalette] = useState(false);
  const [fontSize, cycleFont] = useFontSize();
  const overall = overallProgress(progress, routeCourse(pathname));
  const streak = useMemo(() => streakInfo(progress), [progress]);
  const level = useMemo(() => levelInfo(computeXp(progress)), [progress]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPalette((p) => !p);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const links = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: learnTo, label: 'Learn', icon: BookOpen, match: '/learn' },
    { to: '/practice', label: 'Practice', icon: Dumbbell },
    { to: '/quizzes', label: 'Quizzes', icon: ClipboardCheck },
    { to: '/reference', label: 'Reference', icon: Library },
    { to: '/explorer', label: 'Playground', icon: Database },
    { to: '/progress', label: 'Progress', icon: BarChart3 },
  ];

  return (
    <MotionConfig reducedMotion="user">
    <div className="flex h-dvh flex-col">
      <a href="#main" className="skip-link">Skip to content</a>
      <header className="glass relative z-30 shrink-0 border-b border-slate-200/80 dark:border-ink-700/80">
        <div className="flex h-14 items-center gap-3 px-4">
          <Link to="/" className="flex items-center gap-2 font-semibold text-slate-900 dark:text-slate-50">
            <motion.span whileHover={{ rotate: -8, scale: 1.1 }} whileTap={{ scale: 0.92 }} className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-indigo-500 via-indigo-600 to-violet-600 font-mono text-[11px] font-bold text-white shadow-md shadow-indigo-500/30" aria-hidden>SQL</motion.span>
            SQL Academy
          </Link>
          <nav aria-label="Main" className="ml-3 hidden items-center gap-0.5 lg:flex">
            {links.map((l) => (
              <NavLink
                key={l.label}
                to={l.to}
                end={l.end}
                className={({ isActive }) => pillClass(l.match ? pathname.startsWith(l.match) : isActive)}
              >
                {({ isActive }) => (
                  <>
                    {(l.match ? pathname.startsWith(l.match) : isActive) && <Pill />}
                    <l.icon className="h-4 w-4" aria-hidden /> {l.label}
                  </>
                )}
              </NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-1.5">
            <Link to="/progress" aria-label={`Level ${level.level}, ${streak.current} day streak. Open your progress`} className="mr-1 hidden items-center gap-1.5 rounded-full border border-slate-200 bg-white/60 py-1 pl-1 pr-2 transition hover:border-indigo-300 sm:flex dark:border-ink-700 dark:bg-ink-850/60 dark:hover:border-indigo-600">
              <span className="grid h-6 min-w-6 place-items-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 px-1 text-[11px] font-bold text-white">{level.level}</span>
              <StreakChip streak={streak} className="!px-1.5 !py-0.5" />
            </Link>
            <button type="button" onClick={() => setPalette(true)} aria-label="Search the course (Ctrl or Command K)" className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white/60 px-3 py-1.5 text-sm text-slate-500 transition hover:border-indigo-300 hover:text-slate-800 dark:border-ink-700 dark:bg-ink-850/60 dark:hover:border-indigo-600 dark:hover:text-slate-200">
              <Search className="h-4 w-4" aria-hidden /> <span className="hidden sm:inline">Search</span>
              <kbd className="hidden rounded border border-slate-200 px-1 text-[10px] sm:inline dark:border-ink-700">⌘K</kbd>
            </button>
            <button type="button" onClick={cycleFont} aria-label={`Text size ${fontSize}%. Press to change`} title={`Text size ${fontSize}%`} className="rounded-md p-2 text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-ink-800">
              <CaseSensitive className="h-5 w-5" />
            </button>
            <button type="button" onClick={toggle} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`} className="relative grid h-9 w-9 place-items-center overflow-hidden rounded-md text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-ink-800">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span key={theme} initial={{ rotate: -80, opacity: 0, scale: 0.6 }} animate={{ rotate: 0, opacity: 1, scale: 1 }} exit={{ rotate: 80, opacity: 0, scale: 0.6 }} transition={{ duration: 0.18 }} className="absolute">
                  {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                </motion.span>
              </AnimatePresence>
            </button>
            <button type="button" onClick={() => setMenu((m) => !m)} aria-expanded={menu} aria-controls="mobile-nav" aria-label="Toggle navigation menu" className="rounded-md p-2 text-slate-600 hover:bg-slate-100 lg:hidden dark:text-slate-300 dark:hover:bg-ink-800">
              {menu ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
        {/* Course progress hairline: always visible, so progress is never out of sight. */}
        <div className="absolute inset-x-0 bottom-0 h-[2px] bg-slate-200/60 dark:bg-ink-800" role="progressbar" aria-label="Course progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={overall.percent}>
          <motion.div className="h-full bg-gradient-to-r from-indigo-500 via-violet-500 to-sky-400" initial={false} animate={{ width: `${overall.percent}%` }} transition={{ type: 'spring', stiffness: 80, damping: 20 }} />
        </div>
        <AnimatePresence>
          {menu && (
            <motion.nav id="mobile-nav" aria-label="Main (mobile)" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="absolute left-0 right-0 top-14 grid gap-1 border-b border-slate-200 bg-white p-3 shadow-lg lg:hidden dark:border-ink-700 dark:bg-ink-900">
              {links.map((l) => (
                <NavLink key={l.label} to={l.to} end={'end' in l ? (l.end as boolean | undefined) : undefined} onClick={() => setMenu(false)} className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-ink-800">
                  <l.icon className="h-4 w-4" aria-hidden /> {l.label}
                </NavLink>
              ))}
            </motion.nav>
          )}
        </AnimatePresence>
      </header>
      <main id="main" className="min-h-0 flex-1 overflow-auto" tabIndex={-1}>
        <motion.div key={pathname.split('/').slice(0, 2).join('/') + (pathname.startsWith('/learn') ? '' : pathname)} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: [0.2, 0.8, 0.2, 1] }} className="h-full">
          <Outlet />
        </motion.div>
      </main>
      <CommandPalette open={palette} onClose={() => setPalette(false)} />
      <RewardToasts />
    </div>
    </MotionConfig>
  );
}
