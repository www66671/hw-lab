import React, { useEffect } from 'react';
import { Cpu } from 'lucide-react';
import { NodeDetailView } from './components/curriculum/NodeDetailView';
import { RoadmapView } from './components/curriculum/RoadmapView';
import { LabView } from './components/lab/LabView';
import { AppShell } from './components/layout/AppShell';
import { ProfileView } from './components/profile/ProfileView';
import { QuizCenterView } from './components/quiz/QuizCenterView';
import { ReviewView } from './components/review/ReviewView';
import { useAppStore } from './store/useAppStore';

export const App: React.FC = () => {
  const hydrated = useAppStore((s) => s.hydrated);
  const hydrate = useAppStore((s) => s.hydrate);
  const activeTab = useAppStore((s) => s.activeTab);
  const selectedNodeId = useAppStore((s) => s.selectedNodeId);
  const activeLabId = useAppStore((s) => s.activeLabId);
  const setActiveLabId = useAppStore((s) => s.setActiveLabId);
  const activeCalcTab = useAppStore((s) => s.activeCalcTab);
  const setActiveCalcTab = useAppStore((s) => s.setActiveCalcTab);
  const labPreset = useAppStore((s) => s.labPreset);
  const setSearchOpen = useAppStore((s) => s.setSearchOpen);
  const searchOpen = useAppStore((s) => s.searchOpen);
  const leftSidebarOpen = useAppStore((s) => s.leftSidebarOpen);
  const setLeftSidebarOpen = useAppStore((s) => s.setLeftSidebarOpen);
  const rightPanelOpen = useAppStore((s) => s.rightPanelOpen);
  const setRightPanelOpen = useAppStore((s) => s.setRightPanelOpen);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(!searchOpen);
        return;
      }

      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) {
        return;
      }

      if (e.key === '[') {
        setLeftSidebarOpen(!leftSidebarOpen);
      } else if (e.key === ']') {
        setRightPanelOpen(!rightPanelOpen);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    searchOpen,
    setSearchOpen,
    leftSidebarOpen,
    setLeftSidebarOpen,
    rightPanelOpen,
    setRightPanelOpen
  ]);

  if (!hydrated) {
    return (
      <div className="min-h-screen w-full bg-canvas text-ink flex flex-col items-center justify-center gap-3">
        <div className="w-11 h-11 rounded-xl bg-amber/15 border border-amber/50 flex items-center justify-center animate-pulse">
          <Cpu className="w-6 h-6 text-amber" />
        </div>
        <div className="text-sm font-mono text-muted">
          正在加载 HW-Lab 本地工程数据库...
        </div>
      </div>
    );
  }

  return (
    <AppShell>
      {activeTab === 'roadmap' &&
        (selectedNodeId ? (
          <NodeDetailView nodeId={selectedNodeId} />
        ) : (
          <RoadmapView />
        ))}

      {activeTab === 'review' && <ReviewView />}

      {activeTab === 'lab' && (
        <LabView
          activeLab={activeLabId}
          onSelectLab={setActiveLabId}
          calcTab={activeCalcTab}
          onSelectCalcTab={setActiveCalcTab}
          preset={labPreset}
        />
      )}

      {activeTab === 'quiz' && <QuizCenterView />}

      {activeTab === 'profile' && <ProfileView />}
    </AppShell>
  );
};

export default App;
