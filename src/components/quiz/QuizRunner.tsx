import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  ExternalLink,
  HelpCircle,
  Layers,
  Send,
  Wrench,
  XCircle,
} from 'lucide-react';
import { NODE_MAP, STAGE_META_MAP } from '../../data/curriculum';
import { gradeQuestion } from '../../data/quizzes';
import { useAppStore } from '../../store/useAppStore';
import type { QuizAttempt, QuizQuestion, QuizQuestionType, StageId } from '../../types';
import { MathBlock } from '../common/MathBlock';
import { QuizWaveformSvg } from '../diagrams/QuizWaveforms';

interface QuizRunnerProps {
  questions: QuizQuestion[];
  mode: QuizAttempt['mode'];
  stageId?: StageId;
  title: string;
  onFinish: () => void;
  onCancel: () => void;
}

type AnswerMap = Record<string, string[] | string>;

const TYPE_LABEL: Record<QuizQuestionType, string> = {
  single: '单选题',
  multiple: '多选题',
  calculation: '工程计算题',
  waveform: '示波器波形诊断',
  troubleshooting: '硬件故障排查',
};

function formatDuration(sec: number): string {
  const mins = Math.floor(sec / 60);
  const rem = sec % 60;
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

function formatUserAnswer(q: QuizQuestion, ans: string[] | string | undefined): string {
  if (q.type === 'calculation') {
    const val = typeof ans === 'string' ? ans.trim() : '';
    if (!val) return '未作答';
    return q.numericAnswer?.unit ? `${val} ${q.numericAnswer.unit}` : val;
  }
  const selected = Array.isArray(ans) ? ans : [];
  if (selected.length === 0) return '未作答';
  const optMap = new Map((q.options ?? []).map((o) => [o.id, o.text]));
  return selected
    .map((id) => `${id.toUpperCase()}. ${optMap.get(id) ?? id}`)
    .join('；');
}

function formatTargetAnswer(q: QuizQuestion): string {
  if (q.numericAnswer) return q.numericAnswer.displayAnswer;
  const ids = new Set(q.correctOptionIds ?? []);
  return (q.options ?? [])
    .filter((o) => ids.has(o.id))
    .map((o) => `${o.id.toUpperCase()}. ${o.text}`)
    .join('；');
}

function isAnswered(q: QuizQuestion, ans: string[] | string | undefined): boolean {
  if (q.type === 'calculation') {
    return typeof ans === 'string' && ans.trim().length > 0;
  }
  return Array.isArray(ans) && ans.length > 0;
}

export const QuizRunner: React.FC<QuizRunnerProps> = ({
  questions,
  mode,
  stageId,
  title,
  onFinish,
  onCancel,
}) => {
  const recordQuizAttempt = useAppStore((s) => s.recordQuizAttempt);
  const recordWrongQuestion = useAppStore((s) => s.recordWrongQuestion);
  const addWrongQuestionToSrs = useAppStore((s) => s.addWrongQuestionToSrs);
  const selectNode = useAppStore((s) => s.selectNode);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<AnswerMap>({});
  const [showHintMap, setShowHintMap] = useState<Record<string, boolean>>({});
  const [elapsedSec, setElapsedSec] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [gradedResults, setGradedResults] = useState<
    { question: QuizQuestion; correct: boolean; userAnswerText: string }[]
  >([]);
  const [addedSrsIds, setAddedSrsIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (submitted) return;
    const timer = window.setInterval(() => {
      setElapsedSec((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [submitted]);

  const unansweredCount = useMemo(
    () => questions.filter((q) => !isAnswered(q, answers[q.id])).length,
    [questions, answers]
  );

  if (questions.length === 0) {
    return (
      <div className="max-w-2xl mx-auto p-6 rounded-xl bg-surface border border-line text-center space-y-4">
        <p className="text-sm text-muted">当前组卷题目为空。</p>
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 rounded-lg bg-panel border border-line text-sm text-ink"
        >
          返回
        </button>
      </div>
    );
  }

  const currentQ = questions[currentIdx];

  const handleToggleOption = (q: QuizQuestion, optionId: string) => {
    if (submitted) return;
    const isMulti =
      q.type === 'multiple' || (q.correctOptionIds?.length ?? 0) > 1;

    setAnswers((prev) => {
      const existing = Array.isArray(prev[q.id]) ? (prev[q.id] as string[]) : [];
      if (!isMulti) {
        return { ...prev, [q.id]: [optionId] };
      }
      const next = existing.includes(optionId)
        ? existing.filter((id) => id !== optionId)
        : [...existing, optionId];
      return { ...prev, [q.id]: next };
    });
  };

  const handleNumericChange = (qId: string, val: string) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [qId]: val }));
  };

  const handleSubmit = async () => {
    if (submitted || submitting) return;
    setSubmitting(true);
    try {
      const results = questions.map((q) => {
        const raw = answers[q.id] ?? (q.type === 'calculation' ? '' : []);
        const correct = gradeQuestion(q, raw);
        const userAnswerText = formatUserAnswer(q, raw);
        return { question: q, correct, userAnswerText };
      });

      const score = results.filter((r) => r.correct).length;
      const total = results.length;
      const accuracy = total > 0 ? Math.round((score / total) * 100) : 0;

      for (const item of results) {
        if (!item.correct) {
          await recordWrongQuestion(item.question, item.userAnswerText);
        }
      }

      await recordQuizAttempt({
        mode,
        stageId,
        score,
        total,
        accuracy,
        durationSec: elapsedSec,
        details: results.map((r) => ({
          questionId: r.question.id,
          correct: r.correct,
        })),
      });

      setGradedResults(results);
      setSubmitted(true);
    } finally {
      setSubmitting(false);
    }
  };

  // Post-submit detailed report
  if (submitted) {
    const score = gradedResults.filter((r) => r.correct).length;
    const total = gradedResults.length;
    const accuracy = total > 0 ? Math.round((score / total) * 100) : 0;

    return (
      <div className="max-w-4xl mx-auto space-y-5">
        {/* Summary Card */}
        <div className="rounded-2xl bg-surface border border-line p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-mono text-amber uppercase">
                测评结果报告
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-ink mt-0.5">
                {title}
              </h2>
            </div>
            <button
              type="button"
              onClick={onFinish}
              className="px-4 py-2 rounded-lg bg-amber text-canvas text-sm font-semibold hover:opacity-90 transition-opacity"
            >
              完成并返回
            </button>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="p-3.5 rounded-xl bg-panel border border-line text-center">
              <div className="text-xs text-muted">得分</div>
              <div className="text-xl sm:text-2xl font-mono font-bold text-ink mt-1">
                {score} / {total}
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-panel border border-line text-center">
              <div className="text-xs text-muted">正确率</div>
              <div
                className={`text-xl sm:text-2xl font-mono font-bold mt-1 ${
                  accuracy >= 80
                    ? 'text-green'
                    : accuracy >= 60
                      ? 'text-amber'
                      : 'text-red'
                }`}
              >
                {accuracy}%
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-panel border border-line text-center">
              <div className="text-xs text-muted">用时</div>
              <div className="text-xl sm:text-2xl font-mono font-bold text-cyan mt-1">
                {formatDuration(elapsedSec)}
              </div>
            </div>
          </div>
        </div>

        {/* Per-question Breakdown */}
        <div className="space-y-3">
          {gradedResults.map(({ question, correct, userAnswerText }, idx) => {
            const stage = STAGE_META_MAP[question.stageId];
            const node = NODE_MAP[question.nodeId];
            const added = Boolean(addedSrsIds[question.id]);

            return (
              <div
                key={question.id}
                className={`rounded-xl border p-4 sm:p-5 space-y-3 ${
                  correct
                    ? 'bg-surface border-green/35'
                    : 'bg-surface border-red/40'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-mono font-bold text-muted">
                      Q{idx + 1}
                    </span>
                    {correct ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-green/15 text-green">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>正确</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-red/15 text-red">
                        <XCircle className="w-3.5 h-3.5" />
                        <span>错误（已收入错题本）</span>
                      </span>
                    )}
                    <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-panel text-amber border border-line">
                      {stage?.code ?? question.stageId}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[11px] bg-panel text-cyan border border-line">
                      {TYPE_LABEL[question.type]}
                    </span>
                  </div>

                  {node && (
                    <button
                      type="button"
                      onClick={() => selectNode(node.id)}
                      className="inline-flex items-center gap-1 text-xs text-cyan hover:underline"
                    >
                      <span>{node.title}</span>
                      <ExternalLink className="w-3 h-3" />
                    </button>
                  )}
                </div>

                <p className="text-sm font-medium text-ink leading-relaxed">
                  {question.prompt}
                </p>

                {question.waveformId && (
                  <div className="rounded-xl overflow-hidden border border-line bg-canvas p-2">
                    <QuizWaveformSvg waveformId={question.waveformId} />
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <div
                    className={`p-2.5 rounded-lg border ${
                      correct
                        ? 'bg-green/10 border-green/25 text-green'
                        : 'bg-red/10 border-red/25 text-red'
                    }`}
                  >
                    <span className="font-semibold">你的作答：</span>
                    <span>{userAnswerText}</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-green/10 border border-green/25 text-green">
                    <span className="font-semibold">参考答案：</span>
                    <span>{formatTargetAnswer(question)}</span>
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-panel border border-line space-y-2 text-xs sm:text-sm">
                  <div className="font-semibold text-amber">工程解析</div>
                  <p className="text-ink/90 leading-relaxed whitespace-pre-line">
                    {question.explanation}
                  </p>
                  {question.explanationFormulaLatex && (
                    <div className="p-2.5 rounded-lg bg-canvas border border-line">
                      <MathBlock tex={question.explanationFormulaLatex} />
                    </div>
                  )}
                </div>

                {!correct && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={added}
                      onClick={async () => {
                        await addWrongQuestionToSrs(question);
                        setAddedSrsIds((prev) => ({
                          ...prev,
                          [question.id]: true,
                        }));
                      }}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                        added
                          ? 'border-green/30 bg-green/10 text-green'
                          : 'border-cyan/35 bg-cyan/10 text-cyan hover:bg-cyan/20'
                      }`}
                    >
                      <Layers className="w-3.5 h-3.5" />
                      <span>{added ? '已加入闪卡' : '一键加入闪卡'}</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  const stage = STAGE_META_MAP[currentQ.stageId];
  const currentAnswer = answers[currentQ.id];
  const selectedIds = Array.isArray(currentAnswer) ? currentAnswer : [];
  const isMulti =
    currentQ.type === 'multiple' ||
    (currentQ.correctOptionIds?.length ?? 0) > 1;

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      {/* Header Bar */}
      <div className="rounded-xl bg-surface border border-line px-4 py-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-panel border border-line text-xs text-muted hover:text-ink transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>退出</span>
          </button>
          <span className="text-sm font-semibold text-ink truncate">{title}</span>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-panel border border-line text-xs font-mono text-cyan">
            <Clock className="w-3.5 h-3.5" />
            <span>{formatDuration(elapsedSec)}</span>
          </span>
          <span className="px-2.5 py-1 rounded-md bg-amber/15 border border-amber/30 text-xs font-mono font-semibold text-amber">
            {currentIdx + 1} / {questions.length}
          </span>
        </div>
      </div>

      {/* Question Index Palette */}
      <div className="rounded-xl bg-surface border border-line p-3">
        <div className="flex flex-wrap gap-1.5">
          {questions.map((q, idx) => {
            const answered = isAnswered(q, answers[q.id]);
            const isCurrent = idx === currentIdx;
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => setCurrentIdx(idx)}
                className={`w-8 h-8 rounded-lg text-xs font-mono font-semibold border transition-colors ${
                  isCurrent
                    ? 'border-amber bg-amber text-canvas'
                    : answered
                      ? 'border-green/40 bg-green/15 text-green'
                      : 'border-line bg-panel text-muted hover:text-ink'
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Question Card */}
      <div className="rounded-2xl bg-surface border border-line p-4 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-line/70">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="px-2 py-0.5 rounded text-[11px] font-mono font-semibold bg-amber/15 text-amber border border-amber/25">
              {stage?.code ?? currentQ.stageId}
            </span>
            <span className="px-2 py-0.5 rounded text-[11px] bg-panel text-cyan border border-line">
              {TYPE_LABEL[currentQ.type]}
            </span>
            <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-panel text-muted border border-line">
              难度 {'★'.repeat(currentQ.difficulty)}
            </span>
          </div>
          {isMulti && currentQ.type !== 'calculation' && (
            <span className="text-[11px] text-amber font-medium">
              可选择多个选项
            </span>
          )}
        </div>

        {/* Troubleshooting Scenario Card */}
        {currentQ.type === 'troubleshooting' && currentQ.scenario && (
          <div className="rounded-xl bg-panel border border-amber/35 p-4 space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-amber">
              <Wrench className="w-4 h-4" />
              <span>现场故障排查工单</span>
            </div>
            <div className="space-y-2 text-xs sm:text-sm">
              <div>
                <span className="font-semibold text-red">故障现象：</span>
                <span className="text-ink">{currentQ.scenario.symptom}</span>
              </div>
              <div>
                <div className="font-semibold text-cyan mb-1">实测数据：</div>
                <ul className="list-disc list-inside space-y-0.5 text-ink/90 font-mono text-xs">
                  {currentQ.scenario.measurements.map((m, i) => (
                    <li key={i}>{m}</li>
                  ))}
                </ul>
              </div>
              <div>
                <span className="font-semibold text-muted">电路条件：</span>
                <span className="text-ink/90">{currentQ.scenario.conditions}</span>
              </div>
            </div>
          </div>
        )}

        {/* Waveform SVG */}
        {currentQ.type === 'waveform' && currentQ.waveformId && (
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-cyan">
              <Activity className="w-4 h-4" />
              <span>示波器捕获波形</span>
            </div>
            <div className="rounded-xl overflow-hidden border border-line bg-canvas p-2">
              <QuizWaveformSvg waveformId={currentQ.waveformId} />
            </div>
          </div>
        )}

        {/* Prompt */}
        <p className="text-sm sm:text-base font-semibold text-ink leading-relaxed">
          {currentQ.prompt}
        </p>

        {/* Calculation Input */}
        {currentQ.type === 'calculation' ? (
          <div className="space-y-3">
            <div className="flex items-stretch gap-2 max-w-md">
              <input
                type="number"
                step="any"
                value={typeof currentAnswer === 'string' ? currentAnswer : ''}
                onChange={(e) => handleNumericChange(currentQ.id, e.target.value)}
                placeholder="输入计算数值..."
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-panel border border-line text-base font-mono text-ink placeholder:text-muted/60 focus:outline-none focus:border-amber"
              />
              {currentQ.numericAnswer?.unit && (
                <div className="px-3.5 py-2.5 rounded-xl bg-panel border border-line text-sm font-mono font-semibold text-amber flex items-center">
                  {currentQ.numericAnswer.unit}
                </div>
              )}
            </div>

            {currentQ.numericAnswer && (
              <div className="text-xs text-muted">
                允许工程误差范围：±{currentQ.numericAnswer.tolerancePercent}%
              </div>
            )}

            {currentQ.formulaHintLatex && (
              <div>
                <button
                  type="button"
                  onClick={() =>
                    setShowHintMap((prev) => ({
                      ...prev,
                      [currentQ.id]: !prev[currentQ.id],
                    }))
                  }
                  className="inline-flex items-center gap-1.5 text-xs text-cyan hover:underline"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>
                    {showHintMap[currentQ.id] ? '隐藏公式提示' : '显示公式提示'}
                  </span>
                </button>
                {showHintMap[currentQ.id] && (
                  <div className="mt-2 p-3 rounded-xl bg-panel border border-line">
                    <MathBlock tex={currentQ.formulaHintLatex} />
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          /* Choice Cards (single / multiple / waveform / troubleshooting) */
          <div className="space-y-2.5">
            {(currentQ.options ?? []).map((opt) => {
              const selected = selectedIds.includes(opt.id);
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleToggleOption(currentQ, opt.id)}
                  className={`w-full text-left p-3.5 rounded-xl border flex items-start gap-3 transition-all ${
                    selected
                      ? 'border-amber bg-amber/12 text-ink'
                      : 'border-line bg-panel text-ink/90 hover:border-amber/50'
                  }`}
                >
                  <span
                    className={`mt-0.5 w-5 h-5 shrink-0 flex items-center justify-center text-xs font-mono font-bold border ${
                      isMulti ? 'rounded-md' : 'rounded-full'
                    } ${
                      selected
                        ? 'border-amber bg-amber text-canvas'
                        : 'border-line bg-surface text-muted'
                    }`}
                  >
                    {opt.id.toUpperCase()}
                  </span>
                  <span className="text-xs sm:text-sm leading-relaxed">
                    {opt.text}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Bottom Navigation & Submit */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={currentIdx === 0}
            onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg bg-surface border border-line text-xs sm:text-sm text-ink hover:border-amber disabled:opacity-40 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>上一题</span>
          </button>
          <button
            type="button"
            disabled={currentIdx >= questions.length - 1}
            onClick={() =>
              setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))
            }
            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg bg-surface border border-line text-xs sm:text-sm text-ink hover:border-amber disabled:opacity-40 transition-colors"
          >
            <span>下一题</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-3">
          {unansweredCount > 0 && (
            <span className="inline-flex items-center gap-1 text-xs text-amber">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>还有 {unansweredCount} 题未作答</span>
            </span>
          )}
          <button
            type="button"
            disabled={submitting}
            onClick={() => void handleSubmit()}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-green text-canvas text-xs sm:text-sm font-semibold hover:opacity-90 disabled:opacity-50 transition-opacity"
          >
            <Send className="w-4 h-4" />
            <span>{submitting ? '判卷中...' : '交卷并查看解析'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
