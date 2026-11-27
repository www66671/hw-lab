import React, { useMemo, useState } from 'react';
import {
  Activity,
  Award,
  BookX,
  History,
  Layers,
  Play,
  Target,
  Wrench,
  Zap,
} from 'lucide-react';
import { ALL_STAGES, STAGE_META_MAP } from '../../data/curriculum';
import {
  ALL_QUIZ_QUESTIONS,
  buildSmartPaper,
  getQuestionsByStage,
} from '../../data/quizzes';
import { useAppStore } from '../../store/useAppStore';
import type { QuizAttempt, QuizQuestion, StageId } from '../../types';
import { QuizRunner } from './QuizRunner';
import { WrongBookView } from './WrongBookView';

type QuizSubTab = 'launch' | 'wrong' | 'history';

interface ActiveQuizSession {
  title: string;
  mode: QuizAttempt['mode'];
  stageId?: StageId;
  questions: QuizQuestion[];
}

const MODE_LABELS: Record<QuizAttempt['mode'], string> = {
  mock: '全真模考',
  weak: '薄弱项智能组卷',
  'wrong-drill': '专项/错题重练',
  stage: '阶段测评',
  inline: '随堂自测',
};

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const QuizCenterView: React.FC = () => {
  const wrongQuestions = useAppStore((s) => s.wrongQuestions);
  const nodeProgress = useAppStore((s) => s.nodeProgress);
  const quizAttempts = useAppStore((s) => s.quizAttempts);

  const [subTab, setSubTab] = useState<QuizSubTab>('launch');
  const [activeSession, setActiveSession] = useState<ActiveQuizSession | null>(
    null
  );

  const unresolvedWrongIds = useMemo(
    () =>
      Object.values(wrongQuestions)
        .filter((w) => !w.resolved)
        .map((w) => w.questionId),
    [wrongQuestions]
  );

  const masteredNodeIds = useMemo(
    () =>
      Object.values(nodeProgress)
        .filter((p) => p.status === 'mastered')
        .map((p) => p.nodeId),
    [nodeProgress]
  );

  const diagnosticPool = useMemo(
    () =>
      ALL_QUIZ_QUESTIONS.filter(
        (q) => q.type === 'waveform' || q.type === 'troubleshooting'
      ),
    []
  );

  const stageBestMap = useMemo(() => {
    const map: Partial<Record<StageId, number>> = {};
    for (const att of quizAttempts) {
      if (att.mode === 'stage' && att.stageId) {
        const prev = map[att.stageId] ?? -1;
        if (att.accuracy > prev) {
          map[att.stageId] = att.accuracy;
        }
      }
    }
    return map;
  }, [quizAttempts]);

  const startMockExam = () => {
    const questions = buildSmartPaper({ mode: 'mock', count: 15 });
    setActiveSession({
      title: '全真硬件综合模考 (L1–L5 分层抽题)',
      mode: 'mock',
      questions,
    });
  };

  const startWeakPaper = () => {
    const questions = buildSmartPaper({
      mode: 'weak',
      wrongIds: unresolvedWrongIds,
      masteredNodeIds,
      count: 12,
    });
    setActiveSession({
      title: '薄弱项智能组卷 (错题与未掌握节点优先)',
      mode: 'weak',
      questions,
    });
  };

  const startDiagnosticDrill = () => {
    const shuffled = [...diagnosticPool].sort(() => Math.random() - 0.5);
    setActiveSession({
      title: '示波器波形与现场故障专项特训',
      mode: 'wrong-drill',
      questions: shuffled.slice(0, 12),
    });
  };

  const startStageQuiz = (stageId: StageId) => {
    const stage = STAGE_META_MAP[stageId];
    const questions = buildSmartPaper({
      mode: 'stage',
      stageId,
      count: 10,
    });
    setActiveSession({
      title: `${stage.code} ${stage.title} · 阶段测评`,
      mode: 'stage',
      stageId,
      questions,
    });
  };

  const startWrongDrill = (questions: QuizQuestion[]) => {
    setActiveSession({
      title: '未解决错题一键重练',
      mode: 'wrong-drill',
      questions,
    });
  };

  if (activeSession) {
    return (
      <div className="p-3 sm:p-6">
        <QuizRunner
          questions={activeSession.questions}
          mode={activeSession.mode}
          stageId={activeSession.stageId}
          title={activeSession.title}
          onFinish={() => {
            setActiveSession(null);
            setSubTab('history');
          }}
          onCancel={() => setActiveSession(null)}
        />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-3 sm:p-6 space-y-6">
      {/* Header & Sub-Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-ink flex items-center gap-2">
            <Target className="w-5 h-5 text-amber" />
            <span>多模态测评与故障排查中心</span>
          </h1>
          <p className="text-xs sm:text-sm text-muted mt-0.5">
            题库共 {ALL_QUIZ_QUESTIONS.length} 道精选硬件工程真题 · 支持计算容差判分、示波器波形诊断与故障工单排查
          </p>
        </div>

        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-surface border border-line">
          {(
            [
              { id: 'launch', label: '摸底与模考', icon: Zap },
              {
                id: 'wrong',
                label: `错题本 (${unresolvedWrongIds.length})`,
                icon: BookX,
              },
              {
                id: 'history',
                label: `测评记录 (${quizAttempts.length})`,
                icon: History,
              },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = subTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSubTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
                  active
                    ? 'bg-amber text-canvas font-semibold'
                    : 'text-muted hover:text-ink'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {subTab === 'launch' && (
        <div className="space-y-6">
          {/* Top 3 Smart Launchers */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Full Mock Exam */}
            <div className="rounded-xl bg-surface border border-amber/40 p-5 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-amber">
                    <Award className="w-4 h-4" />
                    <span>FULL MOCK EXAM</span>
                  </span>
                  <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-amber/15 text-amber">
                    15 题
                  </span>
                </div>
                <h2 className="text-base font-bold text-ink">
                  L1–L5 全真分层模考
                </h2>
                <p className="text-xs text-muted leading-relaxed">
                  从五个知识阶段均衡分层抽题，全面检验电路分析、电源拓扑、高速总线与 EMC 工程实战水平。
                </p>
              </div>
              <button
                type="button"
                onClick={startMockExam}
                className="w-full py-2.5 rounded-lg bg-amber text-canvas text-xs sm:text-sm font-semibold hover:opacity-90 transition-opacity inline-flex items-center justify-center gap-1.5"
              >
                <Play className="w-4 h-4" />
                <span>启动全真模考</span>
              </button>
            </div>

            {/* Weak-Spot Smart Paper */}
            <div className="rounded-xl bg-surface border border-cyan/40 p-5 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-cyan">
                    <Target className="w-4 h-4" />
                    <span>SMART WEAKNESS</span>
                  </span>
                  <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-cyan/15 text-cyan">
                    12 题
                  </span>
                </div>
                <h2 className="text-base font-bold text-ink">
                  薄弱项智能靶向组卷
                </h2>
                <p className="text-xs text-muted leading-relaxed">
                  优先抽取你的未解决错题（{unresolvedWrongIds.length}{' '}
                  道）与尚未掌握的知识节点题目，精准查漏补缺。
                </p>
              </div>
              <button
                type="button"
                onClick={startWeakPaper}
                className="w-full py-2.5 rounded-lg bg-cyan text-canvas text-xs sm:text-sm font-semibold hover:opacity-90 transition-opacity inline-flex items-center justify-center gap-1.5"
              >
                <Play className="w-4 h-4" />
                <span>生成薄弱项试卷</span>
              </button>
            </div>

            {/* Troubleshooting & Waveform Special Drill */}
            <div className="rounded-xl bg-surface border border-green/40 p-5 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-green">
                    <Activity className="w-4 h-4" />
                    <span>LAB & DEBUG DRILL</span>
                  </span>
                  <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-green/15 text-green">
                    {Math.min(12, diagnosticPool.length)} 题
                  </span>
                </div>
                <h2 className="text-base font-bold text-ink">
                  波形诊断与故障排查特训
                </h2>
                <p className="text-xs text-muted leading-relaxed">
                  专攻示波器异常波形判读（{diagnosticPool.filter((q) => q.type === 'waveform').length}{' '}
                  题）与真实硬件实验室故障工单排查（{diagnosticPool.filter((q) => q.type === 'troubleshooting').length}{' '}
                  题）。
                </p>
              </div>
              <button
                type="button"
                onClick={startDiagnosticDrill}
                className="w-full py-2.5 rounded-lg bg-green text-canvas text-xs sm:text-sm font-semibold hover:opacity-90 transition-opacity inline-flex items-center justify-center gap-1.5"
              >
                <Wrench className="w-4 h-4" />
                <span>开始专项特训</span>
              </button>
            </div>
          </div>

          {/* Per-Stage Assessments */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm sm:text-base font-semibold text-ink flex items-center gap-2">
                <Layers className="w-4 h-4 text-amber" />
                <span>分阶段摸底测评 (L1–L5)</span>
              </h2>
              <span className="text-xs text-muted">每阶段随机抽取 10 题</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {ALL_STAGES.map((stage) => {
                const count = getQuestionsByStage(stage.id).length;
                const best = stageBestMap[stage.id];

                return (
                  <div
                    key={stage.id}
                    className="rounded-xl bg-surface border border-line p-4 flex flex-col justify-between gap-3 hover:border-amber/50 transition-colors"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="px-2 py-0.5 rounded text-xs font-mono font-bold bg-amber/15 text-amber">
                          {stage.code}
                        </span>
                        <span className="text-[11px] font-mono text-muted">
                          题库 {count} 题
                        </span>
                      </div>
                      <div className="text-sm font-semibold text-ink">
                        {stage.title}
                      </div>
                      <p className="text-[11px] text-muted line-clamp-2">
                        {stage.subtitle}
                      </p>
                    </div>

                    <div className="space-y-2">
                      <div className="text-[11px] font-mono text-muted">
                        历史最佳：
                        <span
                          className={
                            best !== undefined ? 'text-green font-semibold' : ''
                          }
                        >
                          {best !== undefined ? `${best}%` : '暂未测评'}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => startStageQuiz(stage.id)}
                        className="w-full py-2 rounded-lg bg-panel border border-line text-xs font-semibold text-ink hover:border-amber hover:text-amber transition-colors"
                      >
                        开始 {stage.code} 测评
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {subTab === 'wrong' && (
        <WrongBookView onStartWrongDrill={startWrongDrill} />
      )}

      {subTab === 'history' && (
        <section className="rounded-xl bg-surface border border-line p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm sm:text-base font-semibold text-ink">
              历史测评记录 ({quizAttempts.length})
            </h2>
          </div>

          {quizAttempts.length === 0 ? (
            <div className="p-8 rounded-xl bg-panel border border-dashed border-line text-center text-xs sm:text-sm text-muted">
              暂无测评记录。选择上方「摸底与模考」即可开始一次测试。
            </div>
          ) : (
            <div className="space-y-2.5">
              {quizAttempts.map((att) => {
                const stage = att.stageId ? STAGE_META_MAP[att.stageId] : null;
                const dateStr = new Date(att.completedAt).toLocaleString(
                  'zh-CN',
                  {
                    month: '2-digit',
                    day: '2-digit',
                    hour: '2-digit',
                    minute: '2-digit',
                  }
                );

                return (
                  <div
                    key={att.id}
                    className="p-3.5 rounded-xl bg-panel border border-line flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold ${
                          att.accuracy >= 80
                            ? 'bg-green/15 text-green'
                            : att.accuracy >= 60
                              ? 'bg-amber/15 text-amber'
                              : 'bg-red/15 text-red'
                        }`}
                      >
                        {att.accuracy}%
                      </span>
                      <div>
                        <div className="flex items-center gap-1.5 text-sm font-semibold text-ink">
                          <span>{MODE_LABELS[att.mode]}</span>
                          {stage && (
                            <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-amber/15 text-amber">
                              {stage.code}
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-muted">
                          {dateStr} · 用时 {formatDuration(att.durationSec)}
                        </div>
                      </div>
                    </div>

                    <div className="text-sm font-mono font-semibold text-ink">
                      {att.score} / {att.total} 题
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
};
