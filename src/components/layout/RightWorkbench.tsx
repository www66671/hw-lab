import React from 'react';
import { Calculator, FileText, FlaskConical, X } from 'lucide-react';
import { NODE_MAP } from '../../data/curriculum';
import { useAppStore } from '../../store/useAppStore';
import { NoteEditor } from '../curriculum/NoteEditor';
import { EngineeringCalculators } from '../lab/EngineeringCalculators';
import { LabView } from '../lab/LabView';

export const RightWorkbench: React.FC = () => {
  const rightPanelOpen = useAppStore((s) => s.rightPanelOpen);
  const setRightPanelOpen = useAppStore((s) => s.setRightPanelOpen);
  const rightPanelTab = useAppStore((s) => s.rightPanelTab);
  const setRightPanelTab = useAppStore((s) => s.setRightPanelTab);
  const activeLabId = useAppStore((s) => s.activeLabId);
  const setActiveLabId = useAppStore((s) => s.setActiveLabId);
  const activeCalcTab = useAppStore((s) => s.activeCalcTab);
  const setActiveCalcTab = useAppStore((s) => s.setActiveCalcTab);
  const labPreset = useAppStore((s) => s.labPreset);
  const selectedNodeId = useAppStore((s) => s.selectedNodeId);

  if (!rightPanelOpen) return null;

  const activeNoteNodeId = selectedNodeId ?? 's1-resistor';
  const activeNoteNodeTitle =
    NODE_MAP[activeNoteNodeId]?.title ?? activeNoteNodeId;

  return (
    <aside className="hidden lg:flex flex-col w-[420px] xl:w-[460px] border-l border-line bg-surface shrink-0">
      {/* Workbench Header Tabs */}
      <div className="h-12 px-2.5 border-b border-line bg-panel/60 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setRightPanelTab('lab')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              rightPanelTab === 'lab'
                ? 'bg-amber/15 text-amber border border-amber/40'
                : 'text-muted hover:text-ink border border-transparent'
            }`}
          >
            <FlaskConical className="w-3.5 h-3.5" />
            交互仿真
          </button>

          <button
            type="button"
            onClick={() => setRightPanelTab('notes')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              rightPanelTab === 'notes'
                ? 'bg-amber/15 text-amber border border-amber/40'
                : 'text-muted hover:text-ink border border-transparent'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            个人笔记
          </button>

          <button
            type="button"
            onClick={() => setRightPanelTab('calc')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              rightPanelTab === 'calc'
                ? 'bg-amber/15 text-amber border border-amber/40'
                : 'text-muted hover:text-ink border border-transparent'
            }`}
          >
            <Calculator className="w-3.5 h-3.5" />
            工程计算器
          </button>
        </div>

        <button
          type="button"
          onClick={() => setRightPanelOpen(false)}
          aria-label="收起右侧工作台"
          title="收起工作台"
          className="p-1.5 rounded-lg text-muted hover:text-ink hover:bg-panel transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Workbench Content */}
      <div className="flex-1 overflow-y-auto">
        {rightPanelTab === 'lab' && (
          <LabView
            compact
            activeLab={activeLabId}
            onSelectLab={setActiveLabId}
            calcTab={activeCalcTab}
            onSelectCalcTab={setActiveCalcTab}
            preset={labPreset}
          />
        )}

        {rightPanelTab === 'notes' && (
          <div className="p-3 space-y-2.5">
            <div className="px-3 py-2 rounded-lg border border-line bg-panel/60 flex items-center justify-between gap-2 text-xs">
              <span className="text-muted">当前笔记节点：</span>
              <span className="font-semibold text-cyan truncate">
                {activeNoteNodeTitle}
              </span>
            </div>
            <NoteEditor compact nodeId={activeNoteNodeId} />
          </div>
        )}

        {rightPanelTab === 'calc' && (
          <div className="p-3">
            <EngineeringCalculators
              compact
              activeSubTab={activeCalcTab}
              onChangeSubTab={setActiveCalcTab}
            />
          </div>
        )}
      </div>
    </aside>
  );
};
