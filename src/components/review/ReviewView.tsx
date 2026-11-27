import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  Compass,
  Edit3,
  Flame,
  Layers,
  Play,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  ALL_BUILTIN_FLASHCARDS,
  ALL_NODES,
  ALL_STAGES,
  STAGE_META_MAP,
  isNodeUnlocked,
} from '../../data/curriculum';
import { useAppStore } from '../../store/useAppStore';
import type { CustomFlashcard, NodeId, StageId, UserSettings } from '../../types';
import {
  build14DayForecast,
  getTodayDateStr,
  isCardDue,
} from '../../utils/sm2';
import { MathBlock } from '../common/MathBlock';
import { CustomCardModal } from './CustomCardModal';
import { FlashcardDeck, type UnifiedFlashcard } from './FlashcardDeck';

type DeckFilter = 'due' | 'all' | StageId | 'custom';

const GOAL_MINUTES_OPTIONS = [20, 30, 45, 60, 90];

const PACE_OPTIONS: {
  id: UserSettings['paceMode'];
  label: string;
  desc: string;
}[] = [
  { id: 'steady', label: '稳健 steady', desc: '每日 1 节点 + 15 张卡' },
  { id: 'standard', label: '标准 standard', desc: '每日 2 节点 + 25 张卡' },
  { id: 'intensive', label: '冲刺 intensive', desc: '每日 3 节点 + 40 张卡' },
];

const CATEGORY_LABELS: Record<string, string> = {
  concept: '核心概念',
  formula: '关键公式',
  selection: '器件选型',
  waveform: '波形与实测',
};

export const ReviewView: React.FC = () => {
  const settings = useAppStore((s) => s.settings);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const nodeProgress = useAppStore((s) => s.nodeProgress);
  const flashcardStates = useAppStore((s) => s.flashcardStates);
  const customFlashcards = useAppStore((s) => s.customFlashcards);
  const wrongQuestions = useAppStore((s) => s.wrongQuestions);
  const dailyLogs = useAppStore((s) => s.dailyLogs);
  const selectNode = useAppStore((s) => s.selectNode);
  const setActiveTab = useAppStore((s) => s.setActiveTab);
  const deleteCustomFlashcard = useAppStore((s) => s.deleteCustomFlashcard);

  const [deckFilter, setDeckFilter] = useState<DeckFilter>('due');
  const [activeSession, setActiveSession] = useState<{
    title: string;
    cards: UnifiedFlashcard[];
  } | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCard, setEditingCard] = useState<CustomFlashcard | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const todayStr = getTodayDateStr();
  const todayLog = dailyLogs[todayStr] ?? {
    date: todayStr,
    studyMinutes: 0,
    cardsReviewed: 0,
    nodesCompleted: 0,
    quizzesTaken: 0,
    pomodoroCount: 0,
  };

  const allUnifiedCards: UnifiedFlashcard[] = useMemo(() => {
    const builtin: UnifiedFlashcard[] = ALL_BUILTIN_FLASHCARDS.map((c) => ({
      id: c.id,
      stageId: c.stageId,
      nodeId: c.nodeId,
      categoryLabel: CATEGORY_LABELS[c.category] ?? '核心概念',
      front: c.front,
      back: c.back,
      formulaLatex: c.formulaLatex,
      hint: c.hint,
      isCustom: false,
    }));

    const custom: UnifiedFlashcard[] = customFlashcards.map((c) => ({
      id: c.id,
      stageId: c.stageId,
      nodeId: c.nodeId as NodeId | undefined,
      categoryLabel: c.tags[0] ? `#${c.tags[0]}` : '自建闪卡',
      front: c.front,
      back: c.back,
      formulaLatex: c.formulaLatex,
      isCustom: true,
    }));

    return [...custom, ...builtin];
  }, [customFlashcards]);

  const dueCards = useMemo(
    () =>
      allUnifiedCards.filter((c) =>
        isCardDue(flashcardStates[c.id], todayStr)
      ),
    [allUnifiedCards, flashcardStates, todayStr]
  );

  const filteredDeckCards = useMemo(() => {
    if (deckFilter === 'due') return dueCards;
    if (deckFilter === 'all') return allUnifiedCards;
    if (deckFilter === 'custom') {
      return allUnifiedCards.filter((c) => c.isCustom);
    }
    return allUnifiedCards.filter((c) => c.stageId === deckFilter);
  }, [deckFilter, dueCards, allUnifiedCards]);

  const nextRecommendedNode = useMemo(() => {
    const unmastered = ALL_NODES.filter(
      (n) => nodeProgress[n.id]?.status !== 'mastered'
    );
    const unlocked = unmastered.find((n) =>
      isNodeUnlocked(n.id, nodeProgress, settings.unlockMode)
    );
    return unlocked ?? unmastered[0] ?? null;
  }, [nodeProgress, settings.unlockMode]);

  const unresolvedWrongCount = useMemo(
    () =>
      Object.values(wrongQuestions).filter((w) => !w.resolved).length,
    [wrongQuestions]
  );

  const forecast = useMemo(
    () =>
      build14DayForecast(
        allUnifiedCards.map((c) => c.id),
        flashcardStates,
        todayStr
      ),
    [allUnifiedCards, flashcardStates, todayStr]
  );

  const maxForecastCount = useMemo(
    () => Math.max(1, ...forecast.map((d) => d.count)),
    [forecast]
  );

  const studyPct = Math.min(
    100,
    Math.round(
      (todayLog.studyMinutes / Math.max(1, settings.dailyGoalMinutes)) * 100
    )
  );

  const startDeck = (title: string, cards: UnifiedFlashcard[]) => {
    setActiveSession({ title, cards });
  };

  if (activeSession) {
    return (
      <div className="p-3 sm:p-6">
        <FlashcardDeck
          title={activeSession.title}
          cards={activeSession.cards}
          onExit={() => setActiveSession(null)}
        />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-3 sm:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-ink flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber" />
            <span>间隔重复与每日学习规划</span>
          </h1>
          <p className="text-xs sm:text-sm text-muted mt-0.5">
            基于 SM-2 记忆调度算法 · 共 {allUnifiedCards.length} 张闪卡（内置{' '}
            {ALL_BUILTIN_FLASHCARDS.length} + 自建 {customFlashcards.length}）
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setEditingCard(null);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-line bg-surface text-xs sm:text-sm font-medium text-ink hover:border-amber transition-colors"
          >
            <Plus className="w-4 h-4 text-amber" />
            <span>新建自建闪卡</span>
          </button>
          <button
            type="button"
            disabled={dueCards.length === 0}
            onClick={() => startDeck('今日到期闪卡复习', dueCards)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber text-canvas text-xs sm:text-sm font-semibold hover:opacity-90 disabled:opacity-50 transition-opacity"
          >
            <Play className="w-4 h-4" />
            <span>开始今日复习 ({dueCards.length})</span>
          </button>
        </div>
      </div>

      {/* Top Row: Smart Study Planner + Today Checklist */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Smart Study Planner */}
        <section className="lg:col-span-5 rounded-xl bg-surface border border-line p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm sm:text-base font-semibold text-ink flex items-center gap-2">
              <CalendarClock className="w-4 h-4 text-cyan" />
              <span>智能学习计划</span>
            </h2>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-panel text-muted border border-line">
              今日已刷 {todayLog.cardsReviewed} 卡
            </span>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-medium text-muted">每日学习时长目标</div>
            <div className="grid grid-cols-5 gap-1.5">
              {GOAL_MINUTES_OPTIONS.map((mins) => {
                const active = settings.dailyGoalMinutes === mins;
                return (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => void updateSettings({ dailyGoalMinutes: mins })}
                    className={`py-2 rounded-lg border text-xs font-mono font-semibold transition-colors ${
                      active
                        ? 'border-amber bg-amber/15 text-amber'
                        : 'border-line bg-panel text-muted hover:text-ink'
                    }`}
                  >
                    {mins}m
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-medium text-muted">学习节奏模式</div>
            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-2">
              {PACE_OPTIONS.map((p) => {
                const active = settings.paceMode === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => void updateSettings({ paceMode: p.id })}
                    className={`flex items-center justify-between px-3 py-2.5 rounded-lg border text-left transition-colors ${
                      active
                        ? 'border-cyan bg-cyan/10 text-ink'
                        : 'border-line bg-panel text-muted hover:text-ink'
                    }`}
                  >
                    <span className="text-xs sm:text-sm font-medium">{p.label}</span>
                    <span className="text-[11px] font-mono opacity-80">
                      {p.desc}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Dynamic Today Checklist */}
        <section className="lg:col-span-7 rounded-xl bg-surface border border-line p-4 sm:p-5 space-y-3.5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm sm:text-base font-semibold text-ink flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-green" />
              <span>今日任务清单</span>
            </h2>
            <span className="text-xs font-mono text-muted">{todayStr}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* 1) Daily study minutes */}
            <div className="p-3.5 rounded-xl bg-panel border border-line space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-medium text-ink">
                  <Flame className="w-4 h-4 text-amber" />
                  <span>今日学习时长</span>
                </div>
                <span className="text-xs font-mono text-amber font-semibold">
                  {todayLog.studyMinutes} / {settings.dailyGoalMinutes} 分钟
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-canvas overflow-hidden border border-line">
                <div
                  className={`h-full transition-all duration-300 ${
                    studyPct >= 100 ? 'bg-green' : 'bg-amber'
                  }`}
                  style={{ width: `${studyPct}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-[11px] text-muted">
                <span>完成度 {studyPct}%</span>
                <span>{studyPct >= 100 ? '已达今日目标' : '继续保持节奏'}</span>
              </div>
            </div>

            {/* 2) Recommended next unmastered node */}
            <div className="p-3.5 rounded-xl bg-panel border border-line flex flex-col justify-between gap-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-cyan">
                    <Compass className="w-4 h-4 shrink-0" />
                    <span>推荐下一学习节点</span>
                  </div>
                  {nextRecommendedNode ? (
                    <div className="mt-1">
                      <div className="text-sm font-semibold text-ink truncate">
                        {nextRecommendedNode.title}
                      </div>
                      <div className="text-[11px] text-muted truncate">
                        {STAGE_META_MAP[nextRecommendedNode.stageId].code} · 约{' '}
                        {nextRecommendedNode.estimatedMinutes} 分钟
                      </div>
                    </div>
                  ) : (
                    <div className="text-xs text-green mt-1">
                      全部 25 个核心节点已掌握！
                    </div>
                  )}
                </div>
              </div>
              {nextRecommendedNode && (
                <button
                  type="button"
                  onClick={() => selectNode(nextRecommendedNode.id)}
                  className="w-full py-1.5 rounded-lg bg-cyan/15 text-cyan border border-cyan/30 text-xs font-semibold hover:bg-cyan/25 transition-colors flex items-center justify-center gap-1"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>去学习</span>
                </button>
              )}
            </div>

            {/* 3) Due flashcards */}
            <div className="p-3.5 rounded-xl bg-panel border border-line flex flex-col justify-between gap-2.5">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-medium text-ink">
                    <Layers className="w-4 h-4 text-amber" />
                    <span>待复习闪卡</span>
                  </div>
                  <div className="text-lg font-mono font-bold text-amber mt-0.5">
                    {dueCards.length}{' '}
                    <span className="text-xs font-normal text-muted">张到期</span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                disabled={dueCards.length === 0}
                onClick={() => startDeck('今日到期闪卡复习', dueCards)}
                className="w-full py-1.5 rounded-lg bg-amber text-canvas text-xs font-semibold hover:opacity-90 disabled:opacity-40 transition-opacity"
              >
                {dueCards.length > 0 ? '开始今日复习' : '今日闪卡已清空'}
              </button>
            </div>

            {/* 4) Unresolved wrong questions */}
            <div className="p-3.5 rounded-xl bg-panel border border-line flex flex-col justify-between gap-2.5">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-medium text-ink">
                    <AlertTriangle className="w-4 h-4 text-red" />
                    <span>未解决错题</span>
                  </div>
                  <div className="text-lg font-mono font-bold text-red mt-0.5">
                    {unresolvedWrongCount}{' '}
                    <span className="text-xs font-normal text-muted">道待巩固</span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('quiz')}
                className="w-full py-1.5 rounded-lg bg-red/15 text-red border border-red/30 text-xs font-semibold hover:bg-red/25 transition-colors"
              >
                去错题本巩固
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* 14-Day Review Load Forecast */}
      <section className="rounded-xl bg-surface border border-line p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm sm:text-base font-semibold text-ink flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-amber" />
            <span>未来 14 天复习负荷预测</span>
          </h2>
          <span className="text-xs text-muted">
            含今日到期及新卡队列 · 峰值 {maxForecastCount} 张/日
          </span>
        </div>

        <div className="overflow-x-auto pb-1">
          <div
            className="min-w-[560px] grid gap-1.5 sm:gap-2 items-end h-36 pt-5"
            style={{ gridTemplateColumns: 'repeat(14, minmax(0, 1fr))' }}
          >
            {forecast.map((day, idx) => {
              const barPct =
                day.count === 0
                  ? 4
                  : Math.max(10, Math.round((day.count / maxForecastCount) * 100));
              const isToday = idx === 0;
              return (
                <div
                  key={day.date}
                  className="flex flex-col items-center justify-end h-full gap-1"
                >
                  <span
                    className={`text-[10px] font-mono ${
                      day.count > 0 ? 'text-ink font-semibold' : 'text-muted'
                    }`}
                  >
                    {day.count}
                  </span>
                  <div className="w-full flex-1 flex items-end">
                    <div
                      title={`${day.date}: ${day.count} 张`}
                      className={`w-full rounded-t-md transition-all ${
                        isToday
                          ? 'bg-amber'
                          : day.count > 0
                            ? 'bg-cyan/75 hover:bg-cyan'
                            : 'bg-line/50'
                      }`}
                      style={{ height: `${barPct}%` }}
                    />
                  </div>
                  <span
                    className={`text-[10px] font-mono whitespace-nowrap ${
                      isToday ? 'text-amber font-bold' : 'text-muted'
                    }`}
                  >
                    {day.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Deck Filter & Launch */}
      <section className="rounded-xl bg-surface border border-line p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm sm:text-base font-semibold text-ink">
              闪卡卡组筛选与自由刷卡
            </h2>
            <p className="text-xs text-muted mt-0.5">
              按阶段或到期状态筛选，立即启动全屏交互式刷卡
            </p>
          </div>

          <button
            type="button"
            disabled={filteredDeckCards.length === 0}
            onClick={() => {
              const labelMap: Record<DeckFilter, string> = {
                due: '全部待复习闪卡',
                all: '全库闪卡练习',
                custom: '自建闪卡合集',
                'stage-1': 'L1 阶段闪卡',
                'stage-2': 'L2 阶段闪卡',
                'stage-3': 'L3 阶段闪卡',
                'stage-4': 'L4 阶段闪卡',
                'stage-5': 'L5 阶段闪卡',
              };
              startDeck(labelMap[deckFilter], filteredDeckCards);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-cyan text-canvas text-xs sm:text-sm font-semibold hover:opacity-90 disabled:opacity-40 transition-opacity"
          >
            <Play className="w-4 h-4" />
            <span>开始刷卡 ({filteredDeckCards.length})</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'due', label: `全部待复习 (${dueCards.length})` },
              { id: 'all', label: `全库练习 (${allUnifiedCards.length})` },
              ...ALL_STAGES.map((st) => ({
                id: st.id as DeckFilter,
                label: `${st.code} ${st.title.split(' ')[0]}`,
              })),
              { id: 'custom', label: `仅自建卡片 (${customFlashcards.length})` },
            ] as { id: DeckFilter; label: string }[]
          ).map((chip) => {
            const active = deckFilter === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                onClick={() => setDeckFilter(chip.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                  active
                    ? 'border-amber bg-amber/15 text-amber'
                    : 'border-line bg-panel text-muted hover:text-ink'
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Custom Flashcards Management */}
      <section className="rounded-xl bg-surface border border-line p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm sm:text-base font-semibold text-ink">
              我的自建闪卡库 ({customFlashcards.length})
            </h2>
            <p className="text-xs text-muted mt-0.5">
              错题一键转卡或手动沉淀的项目经验都会保存在此处，并纳入 SM-2 复习调度
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setEditingCard(null);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber/15 text-amber border border-amber/30 text-xs font-semibold hover:bg-amber/25 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>新增卡片</span>
          </button>
        </div>

        {customFlashcards.length === 0 ? (
          <div className="p-6 rounded-xl bg-panel border border-dashed border-line text-center text-xs sm:text-sm text-muted">
            暂无自建闪卡。点击右上角「新增卡片」，或在错题本中点击「加入间隔重复闪卡」即可创建。
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {customFlashcards.map((card) => {
              const stage = STAGE_META_MAP[card.stageId];
              const due = isCardDue(flashcardStates[card.id], todayStr);
              const isConfirming = confirmDeleteId === card.id;

              return (
                <div
                  key={card.id}
                  className="p-4 rounded-xl bg-panel border border-line flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-amber/15 text-amber border border-amber/25">
                          {stage?.code ?? card.stageId}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded text-[11px] font-mono ${
                            due
                              ? 'bg-red/10 text-red border border-red/25'
                              : 'bg-green/10 text-green border border-green/25'
                          }`}
                        >
                          {due ? '待复习' : `下次 ${flashcardStates[card.id]?.dueDate}`}
                        </span>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingCard(card);
                            setModalOpen(true);
                          }}
                          className="p-1.5 rounded-md text-muted hover:text-ink hover:bg-surface transition-colors"
                          aria-label="编辑自建闪卡"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        {isConfirming ? (
                          <button
                            type="button"
                            onClick={() => {
                              void deleteCustomFlashcard(card.id);
                              setConfirmDeleteId(null);
                            }}
                            className="px-2 py-1 rounded text-[11px] font-semibold bg-red text-white"
                          >
                            确认删除
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(card.id)}
                            className="p-1.5 rounded-md text-muted hover:text-red hover:bg-surface transition-colors"
                            aria-label="删除自建闪卡"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="text-sm font-semibold text-ink line-clamp-2">
                      {card.front}
                    </div>
                    <div className="text-xs text-muted line-clamp-3 whitespace-pre-line">
                      {card.back}
                    </div>
                    {card.formulaLatex && (
                      <div className="p-2 rounded-lg bg-canvas border border-line overflow-x-auto">
                        <MathBlock tex={card.formulaLatex} />
                      </div>
                    )}
                  </div>

                  {card.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {card.tags.map((t, i) => (
                        <span
                          key={`${card.id}-tag-${i}`}
                          className="px-1.5 py-0.5 rounded text-[10px] bg-surface border border-line text-muted"
                        >
                          #{t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      <CustomCardModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingCard(null);
        }}
        initialCard={editingCard}
      />
    </div>
  );
};
