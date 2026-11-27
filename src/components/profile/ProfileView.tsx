import React, { useMemo } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Flame,
  Layers,
  Lock,
  Moon,
  Sun,
  Unlock
} from 'lucide-react';
import { ALL_NODES, ALL_STAGES } from '../../data/curriculum';
import { useAppStore } from '../../store/useAppStore';
import { getTodayDateStr } from '../../utils/sm2';
import { PomodoroWidget } from '../common/PomodoroWidget';
import { DataSyncCenter } from './DataSyncCenter';
import { HeatmapChart } from './HeatmapChart';
import { RadarChart } from './RadarChart';

function shiftDateStr(dateStr: string, deltaDays: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  dt.setDate(dt.getDate() + deltaDays);
  const yy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const dd = String(dt.getDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

function formatTotalDuration(totalMinutes: number): string {
  if (totalMinutes < 60) return `${totalMinutes} 分钟`;
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  return mins > 0 ? `${hours} 小时 ${mins} 分钟` : `${hours} 小时`;
}

export const ProfileView: React.FC = () => {
  const nodeProgress = useAppStore((s) => s.nodeProgress);
  const dailyLogs = useAppStore((s) => s.dailyLogs);
  const flashcardStates = useAppStore((s) => s.flashcardStates);
  const settings = useAppStore((s) => s.settings);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const selectNode = useAppStore((s) => s.selectNode);

  const kpi = useMemo(() => {
    const todayStr = getTodayDateStr();
    const isActive = (date: string) => {
      const log = dailyLogs[date];
      return Boolean(
        log &&
          (log.studyMinutes > 0 ||
            log.cardsReviewed > 0 ||
            log.nodesCompleted > 0 ||
            log.quizzesTaken > 0)
      );
    };

    let streak = 0;
    let cursor = isActive(todayStr) ? todayStr : shiftDateStr(todayStr, -1);
    while (isActive(cursor)) {
      streak += 1;
      cursor = shiftDateStr(cursor, -1);
    }

    let totalMinutes = 0;
    let totalCardsReviewed = 0;
    for (const log of Object.values(dailyLogs)) {
      totalMinutes += log.studyMinutes;
      totalCardsReviewed += log.cardsReviewed;
    }

    const todayMinutes = dailyLogs[todayStr]?.studyMinutes ?? 0;

    const masteredCount = ALL_NODES.filter(
      (n) => nodeProgress[n.id]?.status === 'mastered'
    ).length;
    const inProgressCount = ALL_NODES.filter(
      (n) => nodeProgress[n.id]?.status === 'in_progress'
    ).length;

    const activeSrsCards = Object.values(flashcardStates).filter(
      (st) => Boolean(st.lastReviewedAt)
    ).length;

    return {
      streak,
      totalMinutes,
      todayMinutes,
      masteredCount,
      inProgressCount,
      totalCardsReviewed,
      activeSrsCards
    };
  }, [dailyLogs, nodeProgress, flashcardStates]);

  const handleJumpStage = (stageNodeIds: string[]) => {
    const firstPending =
      stageNodeIds.find((id) => nodeProgress[id]?.status !== 'mastered') ??
      stageNodeIds[0];
    if (firstPending) {
      selectNode(firstPending as (typeof ALL_NODES)[number]['id']);
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto p-3 sm:p-5 space-y-5">
      {/* Header & Global Switches */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-line">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-ink tracking-tight">
            个人学习中心与数据同步
          </h2>
          <p className="text-xs text-muted mt-0.5 font-mono">
            HW-LAB // TELEMETRY, ANALYTICS &amp; CLOUD SYNC
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Theme Toggle */}
          <div className="inline-flex rounded-lg bg-panel p-1 border border-line">
            <button
              type="button"
              onClick={() => void updateSettings({ theme: 'dark' })}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                settings.theme === 'dark'
                  ? 'bg-surface text-amber border border-amber/40 shadow-sm'
                  : 'text-muted hover:text-ink'
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
              <span>示波器暗黑模式</span>
            </button>
            <button
              type="button"
              onClick={() => void updateSettings({ theme: 'light' })}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                settings.theme === 'light'
                  ? 'bg-surface text-amber border border-amber/40 shadow-sm'
                  : 'text-muted hover:text-ink'
              }`}
            >
              <Sun className="w-3.5 h-3.5" />
              <span>白纸阅读模式</span>
            </button>
          </div>

          {/* Unlock Mode Toggle */}
          <div className="inline-flex rounded-lg bg-panel p-1 border border-line">
            <button
              type="button"
              onClick={() => void updateSettings({ unlockMode: 'free' })}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                settings.unlockMode === 'free'
                  ? 'bg-surface text-green border border-green/40 shadow-sm'
                  : 'text-muted hover:text-ink'
              }`}
            >
              <Unlock className="w-3.5 h-3.5" />
              <span>自由查阅</span>
            </button>
            <button
              type="button"
              onClick={() => void updateSettings({ unlockMode: 'gated' })}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                settings.unlockMode === 'gated'
                  ? 'bg-surface text-cyan border border-cyan/40 shadow-sm'
                  : 'text-muted hover:text-ink'
              }`}
            >
              <Lock className="w-3.5 h-3.5" />
              <span>闯关解锁</span>
            </button>
          </div>
        </div>
      </div>

      {/* Overview KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-xl bg-surface border border-line p-3.5 sm:p-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-muted">
            <span>连续打卡天数</span>
            <Flame className="w-4 h-4 text-amber" />
          </div>
          <div className="font-mono text-2xl font-bold text-amber tabular-nums">
            {kpi.streak} <span className="text-xs font-normal text-muted">天</span>
          </div>
          <div className="text-[11px] text-muted">
            今日目标 {kpi.todayMinutes} / {settings.dailyGoalMinutes} 分钟
          </div>
        </div>

        <div className="rounded-xl bg-surface border border-line p-3.5 sm:p-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-muted">
            <span>累计学习时长</span>
            <Clock className="w-4 h-4 text-cyan" />
          </div>
          <div className="font-mono text-xl sm:text-2xl font-bold text-ink tabular-nums">
            {formatTotalDuration(kpi.totalMinutes)}
          </div>
          <div className="text-[11px] text-muted">
            含课程阅读、实验与闪卡专注
          </div>
        </div>

        <div className="rounded-xl bg-surface border border-line p-3.5 sm:p-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-muted">
            <span>已掌握知识点</span>
            <CheckCircle2 className="w-4 h-4 text-green" />
          </div>
          <div className="font-mono text-2xl font-bold text-green tabular-nums">
            {kpi.masteredCount} <span className="text-sm text-muted">/ {ALL_NODES.length}</span>
          </div>
          <div className="text-[11px] text-muted">
            学习中 {kpi.inProgressCount} 个核心节点
          </div>
        </div>

        <div className="rounded-xl bg-surface border border-line p-3.5 sm:p-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-muted">
            <span>累计复习闪卡数</span>
            <BookOpen className="w-4 h-4 text-amber" />
          </div>
          <div className="font-mono text-2xl font-bold text-ink tabular-nums">
            {kpi.totalCardsReviewed} <span className="text-xs font-normal text-muted">次</span>
          </div>
          <div className="text-[11px] text-muted">
            已激活 SM-2 记忆曲线 {kpi.activeSrsCards} 张
          </div>
        </div>
      </div>

      {/* Stage L1-L5 Progress Bars */}
      <section className="rounded-xl bg-surface border border-line p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-ink flex items-center gap-2">
            <Layers className="w-4 h-4 text-cyan" />
            <span>Stage L1–L5 路线通关进度</span>
          </h3>
          <span className="text-xs text-muted">点击任意阶段直达未完成节点</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-2.5">
          {ALL_STAGES.map((stage) => {
            const total = stage.nodeIds.length;
            const mastered = stage.nodeIds.filter(
              (id) => nodeProgress[id]?.status === 'mastered'
            ).length;
            const pct = total > 0 ? Math.round((mastered / total) * 100) : 0;

            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => handleJumpStage(stage.nodeIds)}
                className="group text-left rounded-lg bg-panel/60 border border-line p-3 hover:border-amber/60 transition-colors space-y-2"
              >
                <div className="flex items-center justify-between gap-1">
                  <span
                    className="font-mono text-[11px] font-bold px-1.5 py-0.5 rounded"
                    style={{
                      backgroundColor: `color-mix(in srgb, ${stage.color} 18%, transparent)`,
                      color: stage.color
                    }}
                  >
                    {stage.code}
                  </span>
                  <span className="font-mono text-xs font-semibold text-ink">
                    {mastered}/{total}
                  </span>
                </div>

                <div className="text-xs font-semibold text-ink truncate flex items-center justify-between gap-1">
                  <span className="truncate">{stage.title}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-muted group-hover:text-amber shrink-0 transition-colors" />
                </div>

                <div className="h-1.5 w-full rounded-full bg-surface overflow-hidden border border-line/60">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: stage.color
                    }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Pomodoro Timer */}
      <PomodoroWidget />

      {/* Annual Heatmap */}
      <HeatmapChart />

      {/* 6-Axis Capability Radar */}
      <RadarChart />

      {/* Local JSON + GitHub Gist Sync */}
      <DataSyncCenter />
    </div>
  );
};
