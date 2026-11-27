import React, { useEffect, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  ClipboardCheck,
  Compass,
  Cpu,
  FlaskConical,
  Lock,
  PanelLeftClose,
  PanelLeftOpen,
  RotateCw,
  User
} from 'lucide-react';
import {
  ALL_STAGES,
  isNodeUnlocked,
  NODE_MAP
} from '../../data/curriculum';
import { useAppStore } from '../../store/useAppStore';
import type { NavTab, StageId } from '../../types';

const NAV_ITEMS: {
  id: NavTab;
  label: string;
  icon: React.ReactNode;
}[] = [
  { id: 'roadmap', label: '知识路线', icon: <Compass className="w-4 h-4" /> },
  { id: 'review', label: '今日复习', icon: <RotateCw className="w-4 h-4" /> },
  {
    id: 'lab',
    label: '微实验室',
    icon: <FlaskConical className="w-4 h-4" />
  },
  {
    id: 'quiz',
    label: '实战测评',
    icon: <ClipboardCheck className="w-4 h-4" />
  },
  { id: 'profile', label: '个人与同步', icon: <User className="w-4 h-4" /> }
];

export const LeftSidebar: React.FC = () => {
  const leftSidebarOpen = useAppStore((s) => s.leftSidebarOpen);
  const setLeftSidebarOpen = useAppStore((s) => s.setLeftSidebarOpen);
  const activeTab = useAppStore((s) => s.activeTab);
  const setActiveTab = useAppStore((s) => s.setActiveTab);
  const selectedNodeId = useAppStore((s) => s.selectedNodeId);
  const selectNode = useAppStore((s) => s.selectNode);
  const nodeProgress = useAppStore((s) => s.nodeProgress);
  const settings = useAppStore((s) => s.settings);

  const [expandedStages, setExpandedStages] = useState<Record<StageId, boolean>>(
    {
      'stage-1': true,
      'stage-2': false,
      'stage-3': false,
      'stage-4': false,
      'stage-5': false
    }
  );

  useEffect(() => {
    if (!selectedNodeId) return;
    const node = NODE_MAP[selectedNodeId];
    if (node) {
      setExpandedStages((prev) =>
        prev[node.stageId] ? prev : { ...prev, [node.stageId]: true }
      );
    }
  }, [selectedNodeId]);

  const toggleStage = (stageId: StageId) => {
    setExpandedStages((prev) => ({ ...prev, [stageId]: !prev[stageId] }));
  };

  return (
    <aside
      className={`hidden lg:flex flex-col border-r border-line bg-surface shrink-0 transition-all duration-200 ${
        leftSidebarOpen ? 'w-64' : 'w-14'
      }`}
    >
      {/* Sidebar Brand & Collapse Toggle */}
      <div className="h-12 px-2.5 border-b border-line flex items-center justify-between gap-2">
        {leftSidebarOpen && (
          <div className="flex items-center gap-2 min-w-0 pl-1">
            <Cpu className="w-4 h-4 text-amber shrink-0" />
            <span className="text-xs font-mono font-bold text-ink truncate">
              HW-LAB // NAV
            </span>
          </div>
        )}
        <button
          type="button"
          onClick={() => setLeftSidebarOpen(!leftSidebarOpen)}
          aria-label={leftSidebarOpen ? '收起侧边栏' : '展开侧边栏'}
          title={leftSidebarOpen ? '收起侧边栏' : '展开侧边栏'}
          className="p-1.5 rounded-lg text-muted hover:text-ink hover:bg-panel transition-colors mx-auto lg:mx-0"
        >
          {leftSidebarOpen ? (
            <PanelLeftClose className="w-4 h-4" />
          ) : (
            <PanelLeftOpen className="w-4 h-4" />
          )}
        </button>
      </div>

      {/* Primary Navigation */}
      <nav className="p-2 space-y-1 border-b border-line">
        {NAV_ITEMS.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                if (item.id === 'roadmap') {
                  setActiveTab('roadmap');
                } else {
                  setActiveTab(item.id);
                }
              }}
              title={item.label}
              className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors ${
                leftSidebarOpen ? 'justify-start' : 'justify-center'
              } ${
                active
                  ? 'bg-amber/15 text-amber border border-amber/40'
                  : 'text-muted hover:text-ink hover:bg-panel border border-transparent'
              }`}
            >
              <span className="shrink-0">{item.icon}</span>
              {leftSidebarOpen && <span className="truncate">{item.label}</span>}
            </button>
          );
        })}
      </nav>

      {/* Collapsible L1-L5 Stage / Node Tree */}
      {leftSidebarOpen && (
        <div className="flex-1 overflow-y-auto p-2 space-y-1.5">
          <div className="px-2 py-1 text-[10px] font-mono uppercase tracking-wider text-muted">
            课程树 L1 — L5
          </div>

          {ALL_STAGES.map((stage) => {
            const isExpanded = expandedStages[stage.id];
            const stageNodes = stage.nodeIds.map((id) => NODE_MAP[id]);
            const masteredCount = stageNodes.filter(
              (n) => nodeProgress[n.id]?.status === 'mastered'
            ).length;

            return (
              <div key={stage.id} className="space-y-0.5">
                <button
                  type="button"
                  onClick={() => toggleStage(stage.id)}
                  className="w-full flex items-center justify-between gap-1.5 px-2 py-1.5 rounded-lg text-left hover:bg-panel transition-colors"
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    {isExpanded ? (
                      <ChevronDown className="w-3.5 h-3.5 text-muted shrink-0" />
                    ) : (
                      <ChevronRight className="w-3.5 h-3.5 text-muted shrink-0" />
                    )}
                    <span
                      className="px-1.5 py-0.2 rounded text-[10px] font-mono font-bold shrink-0"
                      style={{
                        color: stage.color,
                        backgroundColor: `${stage.color}18`
                      }}
                    >
                      {stage.code}
                    </span>
                    <span className="text-xs font-semibold text-ink truncate">
                      {stage.title}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-muted shrink-0">
                    {masteredCount}/{stageNodes.length}
                  </span>
                </button>

                {isExpanded && (
                  <div className="pl-3 space-y-0.5">
                    {stageNodes.map((node) => {
                      const status =
                        nodeProgress[node.id]?.status ?? 'not_started';
                      const unlocked = isNodeUnlocked(
                        node.id,
                        nodeProgress,
                        settings.unlockMode
                      );
                      const isSelected =
                        activeTab === 'roadmap' && selectedNodeId === node.id;

                      const dotCls =
                        status === 'mastered'
                          ? 'bg-green'
                          : status === 'in_progress'
                            ? 'bg-amber'
                            : 'bg-muted/40';

                      return (
                        <button
                          key={node.id}
                          type="button"
                          disabled={!unlocked}
                          onClick={() => unlocked && selectNode(node.id)}
                          className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-left text-xs transition-colors ${
                            !unlocked
                              ? 'opacity-50 cursor-not-allowed text-muted'
                              : isSelected
                                ? 'bg-cyan/15 text-cyan font-semibold'
                                : 'text-muted hover:text-ink hover:bg-panel/70'
                          }`}
                        >
                          {unlocked ? (
                            <span
                              className={`w-2 h-2 rounded-full shrink-0 ${dotCls}`}
                            />
                          ) : (
                            <Lock className="w-3 h-3 shrink-0 text-muted" />
                          )}
                          <span className="truncate flex-1">{node.title}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </aside>
  );
};
