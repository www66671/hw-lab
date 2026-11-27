import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  FlaskConical,
  HelpCircle,
  Lightbulb,
  Lock,
  ShieldAlert,
  Sigma,
  Star,
  XCircle
} from 'lucide-react';
import {
  ALL_NODES,
  getNodeById,
  getStageById,
  isNodeUnlocked,
  NODE_MAP
} from '../../data/curriculum';
import { getQuestionsByNode, gradeQuestion } from '../../data/quizzes';
import { useAppStore } from '../../store/useAppStore';
import type { NodeId, PitfallItem, QuizQuestion } from '../../types';
import { MathBlock } from '../common/MathBlock';
import { CircuitDiagram } from '../diagrams/CircuitDiagrams';
import { QuizWaveformSvg } from '../diagrams/QuizWaveforms';
import { NoteEditor } from './NoteEditor';

interface NodeDetailViewProps {
  nodeId: NodeId;
}

interface InlineQuizState {
  selectedIds: string[];
  numericInput: string;
  submitted: boolean;
  isCorrect: boolean;
  showHint: boolean;
}

const SEVERITY_META: Record<
  PitfallItem['severity'],
  { label: string; cls: string; icon: React.ReactNode }
> = {
  critical: {
    label: '严重踩坑',
    cls: 'border-red/40 bg-red/15 text-red',
    icon: <ShieldAlert className="w-3.5 h-3.5" />
  },
  warning: {
    label: '注意风险',
    cls: 'border-amber/40 bg-amber/15 text-amber',
    icon: <AlertTriangle className="w-3.5 h-3.5" />
  },
  tip: {
    label: '选型技巧',
    cls: 'border-cyan/40 bg-cyan/15 text-cyan',
    icon: <Lightbulb className="w-3.5 h-3.5" />
  }
};

function createEmptyQuizState(): InlineQuizState {
  return {
    selectedIds: [],
    numericInput: '',
    submitted: false,
    isCorrect: false,
    showHint: false
  };
}

export const NodeDetailView: React.FC<NodeDetailViewProps> = ({ nodeId }) => {
  const node = getNodeById(nodeId);
  const stage = getStageById(node.stageId);
  const questions = useMemo(() => getQuestionsByNode(nodeId), [nodeId]);

  const nodeProgress = useAppStore((s) => s.nodeProgress);
  const settings = useAppStore((s) => s.settings);
  const selectNode = useAppStore((s) => s.selectNode);
  const markNodeMastered = useAppStore((s) => s.markNodeMastered);
  const openLabWithPreset = useAppStore((s) => s.openLabWithPreset);
  const recordWrongQuestion = useAppStore((s) => s.recordWrongQuestion);
  const recordQuizAttempt = useAppStore((s) => s.recordQuizAttempt);

  const isMastered = nodeProgress[nodeId]?.status === 'mastered';

  // Local session pitfall checklist state
  const [checkedPitfalls, setCheckedPitfalls] = useState<Record<number, boolean>>({});

  // Local inline quiz state keyed by questionId
  const [quizStates, setQuizStates] = useState<Record<string, InlineQuizState>>({});
  const questionStartRef = useRef<number>(Date.now());

  useEffect(() => {
    setCheckedPitfalls({});
    setQuizStates({});
    questionStartRef.current = Date.now();
  }, [nodeId]);

  const currentIdx = useMemo(
    () => ALL_NODES.findIndex((n) => n.id === nodeId),
    [nodeId]
  );
  const prevNode = currentIdx > 0 ? ALL_NODES[currentIdx - 1] : null;
  const nextNode =
    currentIdx >= 0 && currentIdx < ALL_NODES.length - 1
      ? ALL_NODES[currentIdx + 1]
      : null;

  const nextUnlocked = nextNode
    ? isNodeUnlocked(nextNode.id, nodeProgress, settings.unlockMode)
    : false;

  const togglePitfall = (idx: number) => {
    setCheckedPitfalls((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const getQState = (qId: string): InlineQuizState =>
    quizStates[qId] ?? createEmptyQuizState();

  const updateQState = (
    qId: string,
    updater: (prev: InlineQuizState) => InlineQuizState
  ) => {
    setQuizStates((prev) => ({
      ...prev,
      [qId]: updater(prev[qId] ?? createEmptyQuizState())
    }));
  };

  const handleToggleOption = (q: QuizQuestion, optId: string) => {
    const st = getQState(q.id);
    if (st.submitted) return;

    if (q.type === 'multiple') {
      const exists = st.selectedIds.includes(optId);
      const next = exists
        ? st.selectedIds.filter((id) => id !== optId)
        : [...st.selectedIds, optId];
      updateQState(q.id, (prev) => ({ ...prev, selectedIds: next }));
    } else {
      updateQState(q.id, (prev) => ({ ...prev, selectedIds: [optId] }));
    }
  };

  const handleGradeInlineQuestion = (q: QuizQuestion) => {
    const st = getQState(q.id);
    if (st.submitted) return;

    const answerPayload =
      q.type === 'calculation' ? st.numericInput.trim() : st.selectedIds;
    const isCorrect = gradeQuestion(q, answerPayload);

    updateQState(q.id, (prev) => ({
      ...prev,
      submitted: true,
      isCorrect
    }));

    const userAnswerText =
      q.type === 'calculation'
        ? `${st.numericInput.trim()} ${q.numericAnswer?.unit ?? ''}`.trim()
        : (q.options ?? [])
            .filter((o) => st.selectedIds.includes(o.id))
            .map((o) => `${o.id.toUpperCase()}. ${o.text}`)
            .join('；') || '未作答';

    if (!isCorrect) {
      void recordWrongQuestion(q, userAnswerText);
    }

    const durationSec = Math.max(
      1,
      Math.round((Date.now() - questionStartRef.current) / 1000)
    );
    questionStartRef.current = Date.now();

    void recordQuizAttempt({
      mode: 'inline',
      stageId: q.stageId,
      score: isCorrect ? 1 : 0,
      total: 1,
      accuracy: isCorrect ? 100 : 0,
      durationSec,
      details: [{ questionId: q.id, correct: isCorrect }]
    });
  };

  const checkedCount = Object.values(checkedPitfalls).filter(Boolean).length;

  return (
    <div className="p-3 sm:p-5 max-w-5xl mx-auto space-y-6">
      {/* Top Navigation & Header Card */}
      <header className="rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={() => selectNode(null)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-line bg-panel text-xs font-medium text-ink hover:border-amber/60 hover:text-amber transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            返回知识路线
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <span
              className="px-2.5 py-1 rounded-lg border text-xs font-mono font-bold"
              style={{
                borderColor: stage.color,
                color: stage.color,
                backgroundColor: `${stage.color}18`
              }}
            >
              {stage.code}.{node.order} · {stage.title}
            </span>

            <button
              type="button"
              onClick={() => void markNodeMastered(nodeId, !isMastered)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                isMastered
                  ? 'border-green bg-green/15 text-green hover:bg-green/25'
                  : 'border-amber bg-amber/15 text-amber hover:bg-amber/25'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              {isMastered ? '已掌握（点击取消）' : '标记已掌握'}
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <h1 className="text-xl sm:text-2xl font-bold text-ink tracking-tight">
            {node.title}
          </h1>
          <p className="text-sm text-muted leading-relaxed">{node.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-muted pt-1">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-panel border border-line">
            <span className="mr-1">工程难度</span>
            {[1, 2, 3, 4, 5].map((s) => (
              <Star
                key={s}
                className={`w-3.5 h-3.5 ${
                  s <= node.difficulty ? 'fill-amber text-amber' : 'text-line'
                }`}
              />
            ))}
          </span>

          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-panel border border-line font-mono">
            <Clock className="w-3.5 h-3.5 text-cyan" />
            预计 {node.estimatedMinutes} min
          </span>

          {node.tags.map((tag) => (
            <span
              key={tag}
              className="px-2 py-0.5 rounded-md bg-panel border border-line text-[11px]"
            >
              #{tag}
            </span>
          ))}
        </div>

        {node.prerequisites.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-line/70">
            <span className="text-xs text-muted">前置知识点：</span>
            {node.prerequisites.map((preId) => {
              const pre = NODE_MAP[preId];
              const preMastered = nodeProgress[preId]?.status === 'mastered';
              return (
                <button
                  key={preId}
                  type="button"
                  onClick={() => selectNode(preId)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs font-medium transition-colors ${
                    preMastered
                      ? 'border-green/40 bg-green/10 text-green hover:border-green'
                      : 'border-line bg-panel text-ink hover:border-amber'
                  }`}
                >
                  {preMastered && <Check className="w-3 h-3" />}
                  {pre?.title ?? preId}
                </button>
              );
            })}
          </div>
        )}
      </header>

      {/* Section 1: 核心原理 */}
      <section className="rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-5">
        <div className="flex items-center gap-2 border-b border-line pb-2.5">
          <BookOpen className="w-4 h-4 text-amber" />
          <h2 className="text-base sm:text-lg font-bold text-ink">
            1. 核心原理与工程直觉
          </h2>
        </div>

        {/* Intuition Highlight Card */}
        <div className="rounded-xl border border-amber/40 bg-amber/10 p-4 space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber uppercase tracking-wider">
            <Lightbulb className="w-4 h-4" />
            物理直觉类比
          </div>
          <p className="text-sm text-ink leading-relaxed">{node.intuition}</p>
        </div>

        <div className="space-y-5">
          {node.principles.map((sec, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-line bg-panel/40 p-4 space-y-3"
            >
              <h3 className="text-sm sm:text-base font-bold text-cyan">
                {sec.heading}
              </h3>
              <p className="text-sm text-ink leading-relaxed">{sec.body}</p>

              {sec.keyPoints.length > 0 && (
                <ul className="space-y-1.5 pl-1">
                  {sec.keyPoints.map((pt, kIdx) => (
                    <li
                      key={kIdx}
                      className="flex items-start gap-2 text-xs sm:text-sm text-ink leading-relaxed"
                    >
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-amber shrink-0" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              )}

              {sec.table && (
                <div className="overflow-x-auto rounded-lg border border-line bg-surface">
                  <table className="w-full border-collapse text-left min-w-[460px]">
                    <thead>
                      <tr className="bg-panel border-b border-line">
                        {sec.table.headers.map((h, hIdx) => (
                          <th
                            key={hIdx}
                            className="px-3 py-2 text-xs font-semibold text-amber"
                          >
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {sec.table.rows.map((row, rIdx) => (
                        <tr
                          key={rIdx}
                          className="border-b border-line/60 last:border-b-0 hover:bg-panel/40"
                        >
                          {row.map((cell, cIdx) => (
                            <td
                              key={cIdx}
                              className="px-3 py-2 text-xs text-ink leading-relaxed"
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Section 2: 关键公式 */}
      <section className="rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-4">
        <div className="flex items-center gap-2 border-b border-line pb-2.5">
          <Sigma className="w-4 h-4 text-cyan" />
          <h2 className="text-base sm:text-lg font-bold text-ink">
            2. 关键公式与物理量边界
          </h2>
        </div>

        <div className="space-y-4">
          {node.formulas.map((f, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-line bg-panel/40 p-4 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-ink">{f.name}</h3>
                <span className="text-[11px] font-mono text-muted">
                  FORMULA #{idx + 1}
                </span>
              </div>

              <div className="rounded-lg border border-line bg-surface px-3 py-2">
                <MathBlock tex={f.latex} />
              </div>

              {f.variables.length > 0 && (
                <div className="overflow-x-auto rounded-lg border border-line bg-surface">
                  <table className="w-full border-collapse text-left">
                    <thead>
                      <tr className="bg-panel border-b border-line">
                        <th className="px-3 py-1.5 text-[11px] font-semibold text-muted">
                          符号
                        </th>
                        <th className="px-3 py-1.5 text-[11px] font-semibold text-muted">
                          物理意义
                        </th>
                        <th className="px-3 py-1.5 text-[11px] font-semibold text-muted">
                          工程单位
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {f.variables.map((v, vIdx) => (
                        <tr
                          key={vIdx}
                          className="border-b border-line/60 last:border-b-0"
                        >
                          <td className="px-3 py-1.5 text-xs font-mono font-semibold text-amber whitespace-nowrap">
                            {v.symbol}
                          </td>
                          <td className="px-3 py-1.5 text-xs text-ink">
                            {v.meaning}
                          </td>
                          <td className="px-3 py-1.5 text-xs font-mono text-cyan whitespace-nowrap">
                            {v.unit}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {f.note && (
                <div className="rounded-lg border border-cyan/30 bg-cyan/10 px-3 py-2 text-xs text-ink leading-relaxed">
                  <span className="font-semibold text-cyan mr-1">
                    工程注解：
                  </span>
                  {f.note}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Section 3: 原理图与关键波形 */}
      <section className="rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between gap-2 border-b border-line pb-2.5">
          <h2 className="text-base sm:text-lg font-bold text-ink">
            3. 原理图与关键波形
          </h2>
          <span className="text-[11px] font-mono text-muted">
            SCHEMATIC & WAVEFORM
          </span>
        </div>

        <CircuitDiagram
          type={node.diagram.type}
          title={node.diagram.title}
          caption={node.diagram.caption}
        />
      </section>

      {/* Section 4: 工程避坑与选型 Checklist */}
      <section className="rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-2.5">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-red" />
            <h2 className="text-base sm:text-lg font-bold text-ink">
              4. 工程避坑与选型 Checklist
            </h2>
          </div>
          <span className="text-xs font-mono text-muted">
            已核对 {checkedCount} / {node.pitfalls.length}
          </span>
        </div>

        <div className="space-y-3">
          {node.pitfalls.map((p, idx) => {
            const sev = SEVERITY_META[p.severity];
            const checked = Boolean(checkedPitfalls[idx]);
            return (
              <div
                key={idx}
                className={`rounded-xl border p-4 transition-colors ${
                  checked
                    ? 'border-green/50 bg-green/5'
                    : 'border-line bg-panel/40'
                }`}
              >
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => togglePitfall(idx)}
                    aria-label={`勾选检查项 ${p.title}`}
                    className={`mt-0.5 w-5 h-5 rounded border flex items-center justify-center shrink-0 transition-colors ${
                      checked
                        ? 'border-green bg-green text-black'
                        : 'border-line bg-surface hover:border-amber'
                    }`}
                  >
                    {checked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </button>

                  <div className="flex-1 min-w-0 space-y-2.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3
                        className={`text-sm font-bold ${
                          checked ? 'line-through text-muted' : 'text-ink'
                        }`}
                      >
                        {p.title}
                      </h3>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10px] font-semibold ${sev.cls}`}
                      >
                        {sev.icon}
                        {sev.label}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs leading-relaxed">
                      <div className="rounded-lg border border-red/30 bg-red/5 p-2.5">
                        <span className="font-semibold text-red block mb-1">
                          常见误区 / 失效根因
                        </span>
                        <p className="text-ink">{p.mistake}</p>
                      </div>
                      <div className="rounded-lg border border-green/30 bg-green/5 p-2.5">
                        <span className="font-semibold text-green block mb-1">
                          正确工程解法
                        </span>
                        <p className="text-ink">{p.solution}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 5: 关联微实验室 */}
      <section className="rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-3">
        <div className="flex items-center gap-2 border-b border-line pb-2.5">
          <FlaskConical className="w-4 h-4 text-amber" />
          <h2 className="text-base sm:text-lg font-bold text-ink">
            5. 关联微实验室（参数联动仿真）
          </h2>
        </div>

        <button
          type="button"
          onClick={() => openLabWithPreset(node.linkedLab)}
          className="w-full text-left rounded-xl border border-amber/40 bg-gradient-to-r from-amber/10 via-panel to-cyan/10 p-4 hover:border-amber transition-all group"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-amber/20 text-amber font-mono text-[11px] font-bold uppercase">
                  {node.linkedLab.labId}
                </span>
                <h3 className="text-sm sm:text-base font-bold text-ink group-hover:text-amber transition-colors">
                  {node.linkedLab.label}
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-muted leading-relaxed">
                {node.linkedLab.description}
              </p>
            </div>

            <span className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-amber text-black text-xs font-bold shrink-0 group-hover:translate-x-0.5 transition-transform">
              一键载入实验台
              <ArrowRight className="w-4 h-4" />
            </span>
          </div>
        </button>
      </section>

      {/* Section 6: 随堂自测 */}
      <section className="rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-2.5">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-cyan" />
            <h2 className="text-base sm:text-lg font-bold text-ink">
              6. 随堂自测（答错自动记入错题本）
            </h2>
          </div>
          <span className="text-xs font-mono text-muted">
            共 {questions.length} 题
          </span>
        </div>

        <div className="space-y-4">
          {questions.map((q, qIdx) => {
            const st = getQState(q.id);
            const canSubmit =
              q.type === 'calculation'
                ? st.numericInput.trim().length > 0
                : st.selectedIds.length > 0;

            return (
              <div
                key={q.id}
                className="rounded-xl border border-line bg-panel/40 p-4 space-y-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-surface border border-line font-mono text-xs font-bold text-amber">
                      Q{qIdx + 1}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-cyan/10 border border-cyan/30 text-[11px] text-cyan font-medium">
                      {q.type === 'single'
                        ? '单选题'
                        : q.type === 'multiple'
                          ? '多选题'
                          : q.type === 'calculation'
                            ? '工程计算'
                            : q.type === 'waveform'
                              ? '波形识图'
                              : '故障排障'}
                    </span>
                  </div>

                  {q.formulaHintLatex && (
                    <button
                      type="button"
                      onClick={() =>
                        updateQState(q.id, (prev) => ({
                          ...prev,
                          showHint: !prev.showHint
                        }))
                      }
                      className="text-xs text-cyan hover:underline"
                    >
                      {st.showHint ? '隐藏公式提示' : '查看公式提示'}
                    </button>
                  )}
                </div>

                <p className="text-sm font-medium text-ink leading-relaxed">
                  {q.prompt}
                </p>

                {st.showHint && q.formulaHintLatex && (
                  <div className="rounded-lg border border-cyan/30 bg-surface px-3 py-2">
                    <MathBlock tex={q.formulaHintLatex} />
                  </div>
                )}

                {/* Troubleshooting Scenario */}
                {q.scenario && (
                  <div className="rounded-lg border border-amber/40 bg-surface p-3 space-y-2 text-xs">
                    <div>
                      <span className="font-semibold text-amber">故障现象：</span>
                      <span className="text-ink">{q.scenario.symptom}</span>
                    </div>
                    <div>
                      <span className="font-semibold text-cyan">实测记录：</span>
                      <ul className="mt-1 space-y-1 pl-4 list-disc text-ink">
                        {q.scenario.measurements.map((m, mIdx) => (
                          <li key={mIdx}>{m}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="text-muted">
                      <span className="font-semibold">工况条件：</span>
                      {q.scenario.conditions}
                    </div>
                  </div>
                )}

                {/* Waveform SVG */}
                {q.waveformId && (
                  <div className="rounded-xl border border-line bg-surface p-2 overflow-hidden">
                    <QuizWaveformSvg waveformId={q.waveformId} />
                  </div>
                )}

                {/* Calculation Input or Options */}
                {q.type === 'calculation' ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="number"
                      step="any"
                      disabled={st.submitted}
                      value={st.numericInput}
                      onChange={(e) =>
                        updateQState(q.id, (prev) => ({
                          ...prev,
                          numericInput: e.target.value
                        }))
                      }
                      placeholder="输入计算数值..."
                      className="w-48 rounded-lg border border-line bg-surface px-3 py-2 text-sm font-mono text-ink focus:outline-none focus:border-amber disabled:opacity-70"
                    />
                    <span className="text-sm font-mono font-semibold text-cyan">
                      {q.numericAnswer?.unit}
                    </span>
                    {q.numericAnswer && (
                      <span className="text-[11px] text-muted">
                        （允许误差 ±{q.numericAnswer.tolerancePercent}%）
                      </span>
                    )}
                  </div>
                ) : (
                  <div className="space-y-2">
                    {(q.options ?? []).map((opt) => {
                      const selected = st.selectedIds.includes(opt.id);
                      const isCorrectOpt = q.correctOptionIds?.includes(opt.id);

                      let optCls =
                        'border-line bg-surface text-ink hover:border-amber/60';
                      if (st.submitted) {
                        if (isCorrectOpt) {
                          optCls = 'border-green bg-green/10 text-ink';
                        } else if (selected && !isCorrectOpt) {
                          optCls = 'border-red bg-red/10 text-ink';
                        } else {
                          optCls = 'border-line bg-surface/60 text-muted';
                        }
                      } else if (selected) {
                        optCls = 'border-amber bg-amber/15 text-ink';
                      }

                      return (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={st.submitted}
                          onClick={() => handleToggleOption(q, opt.id)}
                          className={`w-full text-left flex items-start gap-2.5 px-3 py-2.5 rounded-lg border text-xs sm:text-sm transition-colors ${optCls}`}
                        >
                          <span className="font-mono font-bold uppercase mt-0.5 shrink-0 text-amber">
                            {opt.id}.
                          </span>
                          <span className="flex-1 leading-relaxed">
                            {opt.text}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Submit / Reset Row */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  {!st.submitted ? (
                    <button
                      type="button"
                      disabled={!canSubmit}
                      onClick={() => handleGradeInlineQuestion(q)}
                      className="px-4 py-2 rounded-lg bg-amber text-black text-xs font-semibold disabled:opacity-40 hover:opacity-90 transition-opacity"
                    >
                      核对答案
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        updateQState(q.id, () => createEmptyQuizState())
                      }
                      className="px-3 py-1.5 rounded-lg border border-line bg-surface text-xs text-muted hover:text-ink"
                    >
                      重做本题
                    </button>
                  )}
                </div>

                {/* Grading Result & Explanation */}
                {st.submitted && (
                  <div
                    className={`rounded-xl border p-3.5 space-y-2.5 ${
                      st.isCorrect
                        ? 'border-green/50 bg-green/10'
                        : 'border-red/50 bg-red/10'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-xs font-bold">
                      {st.isCorrect ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-green" />
                          <span className="text-green">
                            回答正确！已记录本次随堂练习
                          </span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-4 h-4 text-red" />
                          <span className="text-red">
                            回答有误（已自动加入错题本）
                            {q.numericAnswer
                              ? ` · 参考答案：${q.numericAnswer.displayAnswer}`
                              : ` · 正确答案：${(q.correctOptionIds ?? [])
                                  .map((id) => id.toUpperCase())
                                  .join(', ')}`}
                          </span>
                        </>
                      )}
                    </div>

                    <p className="text-xs sm:text-sm text-ink leading-relaxed">
                      {q.explanation}
                    </p>

                    {q.explanationFormulaLatex && (
                      <div className="rounded-lg border border-line bg-surface px-3 py-2">
                        <MathBlock tex={q.explanationFormulaLatex} />
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 7: 个人 Markdown 笔记 */}
      <section className="space-y-3">
        <h2 className="text-base sm:text-lg font-bold text-ink px-1">
          7. 个人 Markdown 笔记
        </h2>
        <NoteEditor nodeId={nodeId} />
      </section>

      {/* Bottom Prev / Next Navigation */}
      <nav className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
        {prevNode ? (
          <button
            type="button"
            onClick={() => selectNode(prevNode.id)}
            className="flex-1 flex items-center gap-3 px-4 py-3 rounded-xl border border-line bg-surface hover:border-amber/60 text-left transition-colors"
          >
            <ArrowLeft className="w-4 h-4 text-muted shrink-0" />
            <div className="min-w-0">
              <div className="text-[11px] text-muted">上一节点</div>
              <div className="text-sm font-semibold text-ink truncate">
                {prevNode.title}
              </div>
            </div>
          </button>
        ) : (
          <div className="flex-1" />
        )}

        {nextNode ? (
          <button
            type="button"
            disabled={!nextUnlocked}
            onClick={() => nextUnlocked && selectNode(nextNode.id)}
            className={`flex-1 flex items-center justify-end gap-3 px-4 py-3 rounded-xl border text-right transition-colors ${
              nextUnlocked
                ? 'border-line bg-surface hover:border-amber/60'
                : 'border-line/60 bg-panel/40 opacity-60 cursor-not-allowed'
            }`}
          >
            <div className="min-w-0">
              <div className="text-[11px] text-muted">
                {nextUnlocked ? '下一节点' : '下一节点（需先掌握前置）'}
              </div>
              <div className="text-sm font-semibold text-ink truncate">
                {nextNode.title}
              </div>
            </div>
            {nextUnlocked ? (
              <ArrowRight className="w-4 h-4 text-muted shrink-0" />
            ) : (
              <Lock className="w-4 h-4 text-muted shrink-0" />
            )}
          </button>
        ) : (
          <div className="flex-1" />
        )}
      </nav>
    </div>
  );
};
