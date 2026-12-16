import { useEffect, useRef, useState } from 'react';
import {
  BarChart3,
  Bookmark,
  CheckCircle2,
  GraduationCap,
  History,
  Info,
  LogOut,
  Menu,
  Trophy,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { AuthUser } from '../types/study';

export type DrawerTab =
  | 'diagnostics'
  | 'progress'
  | 'history'
  | 'bookmarks'
  | 'quiz'
  | 'about';

interface HeaderProps {
  user: AuthUser;
  onGoHome: () => void;
  onOpenDrawer: (tab: DrawerTab) => void;
  onOpenProgressPanel: () => void;
  isProgressPanelActive?: boolean;
  onOpenQuizAngolano: () => void;
  isQuizAngolanoActive?: boolean;
  onLogout: () => void;
  completedCount: number;
  bookmarkedCount: number;
  historyCount: number;
}

export function Header({
  user,
  onGoHome,
  onOpenDrawer,
  onOpenProgressPanel,
  isProgressPanelActive = false,
  onOpenQuizAngolano,
  isQuizAngolanoActive = false,
  onLogout,
  completedCount,
  bookmarkedCount,
  historyCount,
}: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [flagError, setFlagError] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    }
    if (menuOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  const handleSelect = (tab: DrawerTab) => {
    setMenuOpen(false);
    onOpenDrawer(tab);
  };

  return (
    <header className="w-full border-b border-white/10 bg-[#111114]">
      <div className="mx-auto flex h-20 max-w-5xl items-center justify-between px-6">
        <motion.button
          type="button"
          onClick={onGoHome}
          whileTap={{ scale: 0.98 }}
          className="group flex items-center gap-3 text-left whitespace-nowrap shrink-0 cursor-pointer"
          aria-label="SABER ANGOLA — Voltar à página inicial"
        >
          {!flagError ? (
            <img
              src="/assets/aistudio/image_64c0cd0b.png"
              alt="Bandeira da República de Angola"
              referrerPolicy="no-referrer"
              onError={() => setFlagError(true)}
              className="h-6 w-9 rounded-[3px] border border-white/15 object-cover shrink-0 transition-transform duration-200 group-hover:scale-105"
            />
          ) : (
            <span
              aria-hidden="true"
              className="flex h-6 w-9 flex-col overflow-hidden rounded-[3px] border border-white/15 shrink-0"
            >
              <span className="h-1/2 w-full bg-[#E52421]" />
              <span className="flex h-1/2 w-full items-center justify-center bg-[#171717]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#F5C400]" />
              </span>
            </span>
          )}
          <span className="font-display text-lg font-bold tracking-tight text-white transition-colors group-hover:text-[#FF4D4A]">
            SABER ANGOLA
          </span>
        </motion.button>

        <div className="flex items-center gap-4 sm:gap-6 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              onOpenProgressPanel();
            }}
            className={`hidden sm:inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isProgressPanelActive
                ? 'text-[#FF4D4A] underline underline-offset-4'
                : 'text-white/85 hover:text-[#FF4D4A]'
            }`}
          >
            <BarChart3 className="h-4 w-4 text-[#E52421]" />
            <span>Meu Progresso</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              onOpenQuizAngolano();
            }}
            className={`hidden sm:inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isQuizAngolanoActive
                ? 'text-[#FF4D4A] underline underline-offset-4'
                : 'text-white/85 hover:text-[#FF4D4A]'
            }`}
          >
            <Trophy className="h-4 w-4 text-[#E52421]" />
            <span>QUIZ ANGOLANO</span>
          </button>

          <div className="relative" ref={menuRef}>
            <motion.button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              whileTap={{ scale: 0.97 }}
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              className="inline-flex min-h-[40px] items-center gap-2 px-3 py-2 text-sm font-medium text-white/85 transition-colors hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Menu</span>
              {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </motion.button>

            <AnimatePresence>
              {menuOpen && (
                <motion.div
                  role="menu"
                  initial={{ opacity: 0, y: -6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.98 }}
                  transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute right-0 z-40 mt-2 w-64 origin-top-right rounded-lg border border-white/15 bg-[#141417] p-2 text-white shadow-2xl"
                >
                  <div className="mb-1.5 border-b border-white/10 px-3 py-2">
                    <p className="truncate text-sm font-semibold text-white">
                      {user.name}
                    </p>
                    <p className="truncate text-xs text-white/55">
                      {user.email}
                    </p>
                  </div>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenQuizAngolano();
                    }}
                    className={`flex w-full items-center justify-between rounded-md px-3 py-2.5 text-left text-sm font-semibold transition-colors cursor-pointer ${
                      isQuizAngolanoActive
                        ? 'bg-[#E52421] text-white'
                        : 'text-white hover:bg-[#E52421]/15'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Trophy
                        className={`h-4 w-4 ${
                          isQuizAngolanoActive ? 'text-white' : 'text-[#FF4D4A]'
                        }`}
                      />
                      <span>QUIZ ANGOLANO</span>
                    </span>
                  </button>

                  <div className="my-1.5 h-px bg-white/10" />

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenProgressPanel();
                    }}
                    className={`flex w-full items-center justify-between rounded-md px-3 py-2.5 text-left text-sm font-semibold transition-colors cursor-pointer ${
                      isProgressPanelActive
                        ? 'bg-[#E52421] text-white'
                        : 'text-white hover:bg-white/5'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <BarChart3
                        className={`h-4 w-4 ${
                          isProgressPanelActive ? 'text-white' : 'text-[#FF4D4A]'
                        }`}
                      />
                      <span>Meu Progresso</span>
                    </span>
                    {completedCount > 0 && (
                      <span
                        className={`text-xs font-medium tabular-nums ${
                          isProgressPanelActive ? 'text-white/90' : 'text-white/60'
                        }`}
                      >
                        {completedCount}
                      </span>
                    )}
                  </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => handleSelect('history')}
                  className="flex w-full items-center justify-between rounded-md px-3 py-2.5 text-left text-sm text-white transition-colors hover:bg-white/5 cursor-pointer"
                >
                  <span className="flex items-center gap-2.5">
                    <History className="h-4 w-4 text-white/80" />
                    <span>Histórico</span>
                  </span>
                  {historyCount > 0 && (
                    <span className="text-xs font-medium text-white/60 tabular-nums">
                      {historyCount}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => handleSelect('bookmarks')}
                  className="flex w-full items-center justify-between rounded-md px-3 py-2.5 text-left text-sm text-white transition-colors hover:bg-white/5 cursor-pointer"
                >
                  <span className="flex items-center gap-2.5">
                    <Bookmark className="h-4 w-4 text-white/80" />
                    <span>Matérias Guardadas</span>
                  </span>
                  {bookmarkedCount > 0 && (
                    <span className="text-xs font-medium text-white/60 tabular-nums">
                      {bookmarkedCount}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => handleSelect('quiz')}
                  className="flex w-full items-center gap-2.5 rounded-md px-3 py-2.5 text-left text-sm text-white transition-colors hover:bg-white/5 cursor-pointer"
                >
                  <GraduationCap className="h-4 w-4 text-white/80" />
                  <span>Provas</span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => handleSelect('about')}
                  className="flex w-full items-center gap-2.5 rounded-md px-3 py-2.5 text-left text-sm text-white/75 transition-colors hover:bg-white/5 hover:text-white cursor-pointer"
                >
                  <Info className="h-4 w-4" />
                  <span>Sobre o SABER ANGOLA</span>
                </button>

                <div className="my-1.5 h-px bg-white/10" />

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onLogout();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-md px-3 py-2.5 text-left text-sm font-medium text-[#FF4D4A] transition-colors hover:bg-[#E52421]/15 cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Terminar sessão</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
          </div>
        </div>
      </div>
    </header>
  );
}
