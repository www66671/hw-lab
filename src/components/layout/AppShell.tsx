import React, { useMemo } from 'react';
import {
  ClipboardCheck,
  Compass,
  Cpu,
  FlaskConical,
  Moon,
  PanelRightClose,
  PanelRightOpen,
  RotateCw,
  Search,
  Sun,
  User
} from 'lucide-react';
import { ALL_BUILTIN_FLASHCARDS } from '../../data/curriculum';
import { useAppStore } from '../../store/useAppStore';
import type { NavTab } from '../../types';
import { getTodayDateStr, isCardDue } from '../../utils/sm2';
import { PomodoroWidget } from '../common/PomodoroWidget';
import { SearchModal } from '../common/SearchModal';
import { LeftSidebar } from './LeftSidebar';
import { RightWorkbench } from './RightWorkbench';

interface AppShellProps {
  children: React.ReactNode;
}

const MOBILE_TABS: {
  id: NavTab;
  label: string;
  icon: React.ReactNode;
}[] = [
  { id: 'roadmap', label: '路线', icon: <Compass className="w-4 h-4" /> },
  { id: 'review', label: '复习', icon: <RotateCw className="w-4 h-4" /> },
  { id: 'lab', label: '实验室', icon: <FlaskConical className="w-4 h-4" /> },
  { id: 'quiz', label: '测评', icon: <ClipboardCheck className="w-4 h-4" /> },
  { id: 'profile', label: '我的', icon: <User className="w-4 h-4" /> }
];

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const activeTab = useAppStore((s) => s.activeTab);
  const setActiveTab = useAppStore((s) => s.setActiveTab);
  const setSearchOpen = useAppStore((s) => s.setSearchOpen);
  const settings = useAppStore((s) => s.settings);
  const toggleTheme = useAppStore((s) => s.toggleTheme);
  const rightPanelOpen = useAppStore((s) => s.rightPanelOpen);
  const setRightPanelOpen = useAppStore((s) => s.setRightPanelOpen);
  const flashcardStates = useAppStore((s) => s.flashcardStates);
  const customFlashcards = useAppStore((s) => s.customFlashcards);
  const wrongQuestions = useAppStore((s) => s.wrongQuestions);

  const dueCount = useMemo(() => {
    const today = getTodayDateStr();
    let count = 0;
    for (const card of ALL_BUILTIN_FLASHCARDS) {
      if (isCardDue(flashcardStates[card.id], today)) count += 1;
    }
    for (const card of customFlashcards) {
      if (isCardDue(flashcardStates[card.id], today)) count += 1;
    }
    return count;
  }, [flashcardStates, customFlashcards]);

  const unresolvedWrongCount = useMemo(
    () => Object.values(wrongQuestions).filter((w) => !w.resolved).length,
    [wrongQuestions]
  );

  const isDark = settings.theme === 'dark';

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden flex flex-col bg-canvas text-ink">
      {/* Top Header Bar */}
      <header className="sticky top-0 z-30 h-14 border-b border-line bg-surface/95 backdrop-blur px-3 sm:px-4 flex items-center justify-between gap-2 min-w-0">
        {/* Brand */}
        <button
          type="button"
          onClick={() => setActiveTab('roadmap')}
          className="flex items-center gap-2 min-w-0 shrink-0 group"
        >
          <div className="w-8 h-8 rounded-lg bg-amber/15 border border-amber/50 flex items-center justify-center shrink-0">
            <Cpu className="w-4 h-4 text-amber" />
          </div>
          <div className="text-left min-w-0">
            <div className="text-sm font-mono font-bold tracking-tight text-ink group-hover:text-amber transition-colors leading-none">
              HW-Lab
            </div>
            <div className="hidden sm:block text-[10px] text-muted mt-0.5 leading-none">
              硬核硬件学习终端
            </div>
          </div>
        </button>

        {/* Search Trigger */}
        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          className="flex-1 max-w-md min-w-0 flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl border border-line bg-panel/70 hover:border-amber/60 text-xs text-muted transition-colors"
        >
          <span className="inline-flex items-center gap-2 min-w-0">
            <Search className="w-3.5 h-3.5 text-amber shrink-0" />
            <span className="truncate">
              <span className="hidden sm:inline">
                搜索节点、公式、笔记、错题...
              </span>
              <span className="sm:hidden">搜索...</span>
            </span>
          </span>
          <kbd className="hidden md:inline-block px-1.5 py-0.5 rounded bg-surface border border-line font-mono text-[10px] text-muted shrink-0">
            Ctrl+K
          </kbd>
        </button>

        {/* Right Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <div className="hidden md:flex">
            <PomodoroWidget compact />
          </div>

          <button
            type="button"
            onClick={() => void toggleTheme()}
            title={isDark ? '切换至白纸阅读模式' : '切换至示波器暗黑模式'}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-line bg-panel text-xs font-medium text-ink hover:border-amber/60 transition-colors"
          >
            {isDark ? (
              <Moon className="w-3.5 h-3.5 text-cyan" />
            ) : (
              <Sun className="w-3.5 h-3.5 text-amber" />
            )}
            <span className="hidden xl:inline">
              {isDark ? '示波器暗黑' : '白纸阅读'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setRightPanelOpen(!rightPanelOpen)}
            title={rightPanelOpen ? '收起右侧工作台' : '打开右侧工作台'}
            className={`hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
              rightPanelOpen
                ? 'border-amber/50 bg-amber/15 text-amber'
                : 'border-line bg-panel text-muted hover:text-ink'
            }`}
          >
            {rightPanelOpen ? (
              <PanelRightClose className="w-3.5 h-3.5" />
            ) : (
              <PanelRightOpen className="w-3.5 h-3.5" />
            )}
            <span className="hidden xl:inline">工作台</span>
          </button>
        </div>
      </header>

      {/* Main Split Workspace */}
      <div className="flex-1 flex min-w-0">
        <LeftSidebar />
        <main className="flex-1 min-w-0 pb-20 lg:pb-6 overflow-x-hidden">
          {children}
        </main>
        <RightWorkbench />
      </div>

      {/* Mobile Fixed 5-Tab Bottom Navigation (< lg) */}
      <nav
        aria-label="移动端主导航"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 border-t border-line bg-surface/95 backdrop-blur pb-safe"
      >
        <div className="grid grid-cols-5 h-14">
          {MOBILE_TABS.map((tab) => {
            const active = activeTab === tab.id;
            const badgeCount =
              tab.id === 'review'
                ? dueCount
                : tab.id === 'quiz'
                  ? unresolvedWrongCount
                  : 0;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
                  active ? 'text-amber' : 'text-muted hover:text-ink'
                }`}
              >
                <div className="relative">
                  {tab.icon}
                  {badgeCount > 0 && (
                    <span
                      className={`absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full text-[9px] font-mono font-bold flex items-center justify-center ${
                        tab.id === 'quiz'
                          ? 'bg-red text-white'
                          : 'bg-amber text-black'
                      }`}
                    >
                      {badgeCount > 99 ? '99+' : badgeCount}
                    </span>
                  )}
                </div>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Global Search Modal */}
      <SearchModal />
    </div>
  );
};
