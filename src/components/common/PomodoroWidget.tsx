import React, { useEffect, useState } from 'react';
import { Coffee, Flame, Pause, Play, RotateCcw, Settings2 } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';

interface PomodoroWidgetProps {
  compact?: boolean;
}

// Ensure only one mounted PomodoroWidget drives the 1s interval at a time.
let activeTickerOwnerId: symbol | null = null;

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const PomodoroWidget: React.FC<PomodoroWidgetProps> = ({ compact = false }) => {
  const pomodoro = useAppStore((s) => s.pomodoro);
  const settings = useAppStore((s) => s.settings);
  const pomodoroStartPause = useAppStore((s) => s.pomodoroStartPause);
  const pomodoroReset = useAppStore((s) => s.pomodoroReset);
  const pomodoroSwitchMode = useAppStore((s) => s.pomodoroSwitchMode);
  const pomodoroTick = useAppStore((s) => s.pomodoroTick);
  const updateSettings = useAppStore((s) => s.updateSettings);

  const [editingDurations, setEditingDurations] = useState(false);
  const [workMinInput, setWorkMinInput] = useState<number>(settings.pomodoroWorkMin);
  const [breakMinInput, setBreakMinInput] = useState<number>(settings.pomodoroBreakMin);

  useEffect(() => {
    setWorkMinInput(settings.pomodoroWorkMin);
    setBreakMinInput(settings.pomodoroBreakMin);
  }, [settings.pomodoroWorkMin, settings.pomodoroBreakMin]);

  useEffect(() => {
    if (!pomodoro.running) return;
    const owner = Symbol('pomodoro-ticker');
    if (activeTickerOwnerId === null) {
      activeTickerOwnerId = owner;
    }
    const timer = window.setInterval(() => {
      if (activeTickerOwnerId === null) {
        activeTickerOwnerId = owner;
      }
      if (activeTickerOwnerId === owner) {
        pomodoroTick();
      }
    }, 1000);

    return () => {
      window.clearInterval(timer);
      if (activeTickerOwnerId === owner) {
        activeTickerOwnerId = null;
      }
    };
  }, [pomodoro.running, pomodoroTick]);

  const totalModeSeconds =
    (pomodoro.mode === 'work' ? settings.pomodoroWorkMin : settings.pomodoroBreakMin) * 60;
  const progressPct =
    totalModeSeconds > 0
      ? Math.min(100, Math.max(0, ((totalModeSeconds - pomodoro.secondsLeft) / totalModeSeconds) * 100))
      : 0;

  const handleSaveDurations = async () => {
    const nextWork = Math.min(90, Math.max(5, Math.round(workMinInput || 25)));
    const nextBreak = Math.min(30, Math.max(1, Math.round(breakMinInput || 5)));
    await updateSettings({
      pomodoroWorkMin: nextWork,
      pomodoroBreakMin: nextBreak
    });
    if (!pomodoro.running) {
      pomodoroSwitchMode(pomodoro.mode);
    }
    setEditingDurations(false);
  };

  if (compact) {
    return (
      <div className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-panel border border-line text-xs">
        <span
          className={`w-2 h-2 rounded-full ${
            pomodoro.running
              ? pomodoro.mode === 'work'
                ? 'bg-amber animate-pulse'
                : 'bg-green animate-pulse'
              : 'bg-muted/50'
          }`}
        />
        <span className="font-mono font-semibold text-ink tabular-nums">
          {formatClock(pomodoro.secondsLeft)}
        </span>
        <button
          type="button"
          onClick={pomodoroStartPause}
          aria-label={pomodoro.running ? '暂停番茄钟' : '开始番茄钟'}
          className="p-1 rounded hover:bg-surface text-muted hover:text-amber transition-colors"
        >
          {pomodoro.running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
        </button>
      </div>
    );
  }

  return (
    <section className="rounded-xl bg-surface border border-line p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div
            className={`p-2 rounded-lg border ${
              pomodoro.mode === 'work'
                ? 'bg-amber/10 border-amber/30 text-amber'
                : 'bg-green/10 border-green/30 text-green'
            }`}
          >
            {pomodoro.mode === 'work' ? (
              <Flame className="w-4 h-4" />
            ) : (
              <Coffee className="w-4 h-4" />
            )}
          </div>
          <div>
            <h3 className="text-sm font-semibold text-ink">硬件实验室番茄专注钟</h3>
            <p className="text-xs text-muted">
              完成专注轮次自动计入今日学习时长 · 今日已完成{' '}
              <span className="font-mono font-semibold text-amber">{pomodoro.completedToday}</span> 个番茄
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setEditingDurations((v) => !v)}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-line bg-panel text-xs text-muted hover:text-ink transition-colors"
        >
          <Settings2 className="w-3.5 h-3.5" />
          <span>时长设置</span>
        </button>
      </div>

      {editingDurations && (
        <div className="rounded-lg bg-panel border border-line p-3 flex flex-wrap items-end gap-3">
          <label className="flex flex-col gap-1 text-xs text-muted">
            <span>专注时长 (分钟)</span>
            <input
              type="number"
              min={5}
              max={90}
              value={workMinInput}
              onChange={(e) => setWorkMinInput(Number(e.target.value))}
              className="w-24 px-2.5 py-1.5 rounded-md bg-surface border border-line text-ink font-mono text-xs focus:outline-none focus:border-amber"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs text-muted">
            <span>休息时长 (分钟)</span>
            <input
              type="number"
              min={1}
              max={30}
              value={breakMinInput}
              onChange={(e) => setBreakMinInput(Number(e.target.value))}
              className="w-24 px-2.5 py-1.5 rounded-md bg-surface border border-line text-ink font-mono text-xs focus:outline-none focus:border-amber"
            />
          </label>
          <button
            type="button"
            onClick={() => void handleSaveDurations()}
            className="px-3 py-1.5 rounded-md bg-amber text-canvas font-medium text-xs hover:opacity-90 transition-opacity"
          >
            应用时长
          </button>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2 flex-1 min-w-0">
          <div className="inline-flex rounded-lg bg-panel p-1 border border-line">
            <button
              type="button"
              onClick={() => pomodoroSwitchMode('work')}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                pomodoro.mode === 'work'
                  ? 'bg-amber/20 text-amber border border-amber/40'
                  : 'text-muted hover:text-ink'
              }`}
            >
              专注研读 ({settings.pomodoroWorkMin}m)
            </button>
            <button
              type="button"
              onClick={() => pomodoroSwitchMode('break')}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                pomodoro.mode === 'break'
                  ? 'bg-green/20 text-green border border-green/40'
                  : 'text-muted hover:text-ink'
              }`}
            >
              护眼休整 ({settings.pomodoroBreakMin}m)
            </button>
          </div>

          <div className="flex items-baseline gap-3">
            <span
              className={`font-mono text-3xl sm:text-4xl font-bold tracking-tight tabular-nums ${
                pomodoro.mode === 'work' ? 'text-ink' : 'text-green'
              }`}
            >
              {formatClock(pomodoro.secondsLeft)}
            </span>
            <span className="text-xs font-mono text-muted">
              {pomodoro.running
                ? pomodoro.mode === 'work'
                  ? 'RUNNING // FOCUS'
                  : 'RUNNING // BREAK'
                : 'STANDBY'}
            </span>
          </div>

          <div className="h-1.5 w-full rounded-full bg-panel overflow-hidden border border-line/60">
            <div
              className={`h-full transition-all duration-300 ${
                pomodoro.mode === 'work' ? 'bg-amber' : 'bg-green'
              }`}
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={pomodoroStartPause}
            className={`inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-semibold transition-colors min-w-[96px] ${
              pomodoro.running
                ? 'bg-panel border border-amber text-amber hover:bg-amber/10'
                : 'bg-amber text-canvas hover:opacity-90'
            }`}
          >
            {pomodoro.running ? (
              <>
                <Pause className="w-4 h-4" />
                <span>暂停</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                <span>开始专注</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={pomodoroReset}
            aria-label="重置计时器"
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg border border-line bg-panel text-xs text-muted hover:text-ink transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            <span>重置</span>
          </button>
        </div>
      </div>
    </section>
  );
};
