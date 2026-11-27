import React, { useEffect } from 'react';
import { Activity, Calculator, Cpu, Zap } from 'lucide-react';
import type { CalcTabId, LabId } from '../../types';
import { DcDcSimulator } from './DcDcSimulator';
import { EngineeringCalculators } from './EngineeringCalculators';
import { MosfetSimulator } from './MosfetSimulator';
import { RcRlcSimulator } from './RcRlcSimulator';

interface LabViewProps {
  activeLab: LabId;
  onSelectLab: (lab: LabId) => void;
  calcTab: CalcTabId;
  onSelectCalcTab: (tab: CalcTabId) => void;
  preset?: Record<string, number | string>;
  compact?: boolean;
}

const LAB_ITEMS: {
  id: LabId;
  label: string;
  shortLabel: string;
  icon: React.ReactNode;
}[] = [
  {
    id: 'rc-rlc',
    label: 'RC/RLC 滤波器',
    shortLabel: 'RC/RLC',
    icon: <Activity className="w-3.5 h-3.5" />
  },
  {
    id: 'dcdc',
    label: 'Buck/Boost 电源',
    shortLabel: 'DC-DC',
    icon: <Zap className="w-3.5 h-3.5" />
  },
  {
    id: 'mosfet',
    label: 'MOSFET 开关',
    shortLabel: 'MOSFET',
    icon: <Cpu className="w-3.5 h-3.5" />
  },
  {
    id: 'calc',
    label: '工程计算器',
    shortLabel: '计算器',
    icon: <Calculator className="w-3.5 h-3.5" />
  }
];

export const LabView: React.FC<LabViewProps> = ({
  activeLab,
  onSelectLab,
  calcTab,
  onSelectCalcTab,
  preset,
  compact = false
}) => {
  useEffect(() => {
    if (!preset) return;
    if (preset.calcTab && typeof preset.calcTab === 'string') {
      const ct = preset.calcTab as CalcTabId;
      if (['divider', 'pcb', 'led', 'thermal', 'db'].includes(ct)) {
        onSelectCalcTab(ct);
      }
    }
  }, [preset, onSelectCalcTab]);

  return (
    <div
      className={`w-full max-w-full overflow-x-hidden ${
        compact ? 'space-y-3 p-2.5' : 'space-y-4 p-3 sm:p-5'
      }`}
    >
      {/* Top Lab Selector Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-line">
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-1.5 w-full sm:w-auto">
          {LAB_ITEMS.map((item) => {
            const active = activeLab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectLab(item.id)}
                className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition-colors ${
                  active
                    ? 'bg-amber/15 border-amber text-amber shadow-sm'
                    : 'bg-surface border-line text-muted hover:text-ink hover:border-muted/50'
                }`}
              >
                {item.icon}
                <span className={compact ? 'hidden sm:inline' : 'inline'}>
                  {item.label}
                </span>
                {compact && <span className="sm:hidden">{item.shortLabel}</span>}
              </button>
            );
          })}
        </div>

        {!compact && (
          <span className="text-[11px] font-mono text-muted hidden md:inline">
            HW-LAB // REAL-TIME PHYSICS BENCH
          </span>
        )}
      </div>

      {/* Active Simulator / Calculator */}
      <div>
        {activeLab === 'rc-rlc' && (
          <RcRlcSimulator preset={preset} compact={compact} />
        )}
        {activeLab === 'dcdc' && (
          <DcDcSimulator preset={preset} compact={compact} />
        )}
        {activeLab === 'mosfet' && (
          <MosfetSimulator preset={preset} compact={compact} />
        )}
        {activeLab === 'calc' && (
          <EngineeringCalculators
            activeSubTab={calcTab}
            onChangeSubTab={onSelectCalcTab}
            compact={compact}
          />
        )}
      </div>
    </div>
  );
};
