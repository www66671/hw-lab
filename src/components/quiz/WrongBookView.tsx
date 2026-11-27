import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Layers,
  Play,
  RotateCcw,
} from 'lucide-react';
import { ALL_STAGES, NODE_MAP, STAGE_META_MAP } from '../../data/curriculum';
import { ALL_QUIZ_QUESTIONS } from '../../data/quizzes';
import { useAppStore } from '../../store/useAppStore';
import type { QuizQuestion, QuizQuestionType, StageId } from '../../types';
import { MathBlock } from '../common/MathBlock';

interface WrongBookViewProps {
  onStartWrongDrill: (questions: QuizQuestion[]) => void;
}

const TYPE_LABELS: Record<QuizQuestionType, string> = {
  single: '单选',
  multiple: '多选',
  calculation: '计算',
  waveform: '波形诊断',
  troubleshooting: '故障排查',
};

function formatCorrectAnswer(q: QuizQuestion): string {
  if (q.numericAnswer) {
    return q.numericAnswer.displayAnswer;
  }
  const ids = new Set(q.correctOptionIds ?? []);
  return (q.options ?? [])
    .filter((o) => ids.has(o.id))
    .map((o) => `${o.id.toUpperCase()}. ${o.text}`)
    .join('；');
}

export const WrongBookView: React.FC<WrongBookViewProps> = ({
  onStartWrongDrill,
}) => {
  const wrongQuestions = useAppStore((s) => s.wrongQuestions);
  const resolveWrongQuestion = useAppStore((s) => s.resolveWrongQuestion);
  const addWrongQuestionToSrs = useAppStore((s) => s.addWrongQuestionToSrs);
  const selectNode = useAppStore((s) => s.selectNode);

  const [statusFilter, setStatusFilter] = useState<'all' | 'unresolved' | 'resolved'>('unresolved');
  const [stageFilter, setStageFilter] = useState<'all' | StageId>('all');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  const questionMap = useMemo(() => {
    const map: Record<string, QuizQuestion> = {};
    for (const q of ALL_QUIZ_QUESTIONS) {
      map[q.id] = q;
    }
    return map;
  }, []);

  const entries = useMemo(() => {
    return Object.values(wrongQuestions)
      .map((record) => ({
        record,
        question: questionMap[record.questionId],
      }))
      .filter((item): item is { record: typeof item.record; question: QuizQuestion } =>
        Boolean(item.question)
      )
      .sort((a, b) => b.record.lastWrongAt - a.record.lastWrongAt);
  }, [wrongQuestions, questionMap]);

  const unresolvedQuestions = useMemo(
    () => entries.filter((e) => !e.record.resolved).map((e) => e.question),
    [entries]
  );

  const visibleEntries = useMemo(() => {
    return entries.filter(({ record }) => {
      if (statusFilter === 'unresolved' && record.resolved) return false;
      if (statusFilter === 'resolved' && !record.resolved) return false;
      if (stageFilter !== 'all' && record.stageId !== stageFilter) return false;
      return true;
    });
  }, [entries, statusFilter, stageFilter]);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-4">
      {/* Top Action Bar */}
      <div className="rounded-xl bg-surface border border-line p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm sm:text-base font-semibold text-ink">
            错题本与故障复盘 ({entries.length})
          </h2>
          <p className="text-xs text-muted mt-0.5">
            未解决 {unresolvedQuestions.length} 道 · 已掌握{' '}
            {entries.length - unresolvedQuestions.length} 道
          </p>
        </div>

        <button
          type="button"
          disabled={unresolvedQuestions.length === 0}
          onClick={() => onStartWrongDrill(unresolvedQuestions)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-red text-white text-xs sm:text-sm font-semibold hover:opacity-90 disabled:opacity-40 transition-opacity"
        >
          <Play className="w-4 h-4" />
          <span>一键重练全部未解决错题 ({unresolvedQuestions.length})</span>
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: 'unresolved', label: `未解决 (${unresolvedQuestions.length})` },
              {
                id: 'resolved',
                label: `已掌握 (${entries.length - unresolvedQuestions.length})`,
              },
              { id: 'all', label: `全部 (${entries.length})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                statusFilter === tab.id
                  ? 'border-amber bg-amber/15 text-amber'
                  : 'border-line bg-surface text-muted hover:text-ink'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setStageFilter('all')}
            className={`px-2.5 py-1 rounded-md text-xs font-mono border ${
              stageFilter === 'all'
                ? 'border-cyan bg-cyan/15 text-cyan'
                : 'border-line bg-surface text-muted hover:text-ink'
            }`}
          >
            全阶段
          </button>
          {ALL_STAGES.map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => setStageFilter(st.id)}
              className={`px-2.5 py-1 rounded-md text-xs font-mono border ${
                stageFilter === st.id
                  ? 'border-cyan bg-cyan/15 text-cyan'
                  : 'border-line bg-surface text-muted hover:text-ink'
              }`}
            >
              {st.code}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      {visibleEntries.length === 0 ? (
        <div className="rounded-xl bg-surface border border-dashed border-line p-8 text-center space-y-2">
          <CheckCircle2 className="w-8 h-8 text-green mx-auto" />
          <div className="text-sm font-medium text-ink">
            当前筛选条件下暂无错题记录
          </div>
          <p className="text-xs text-muted">
            完成阶段测评或全真模考后，做错的题目会自动沉淀到这里。
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {visibleEntries.map(({ record, question }) => {
            const stage = STAGE_META_MAP[question.stageId];
            const node = NODE_MAP[question.nodeId];
            const isExpanded = Boolean(expandedIds[question.id]);

            return (
              <div
                key={question.id}
                className={`rounded-xl border p-4 space-y-3 transition-colors ${
                  record.resolved
                    ? 'bg-panel/60 border-line opacity-85'
                    : 'bg-surface border-line'
                }`}
              >
                {/* Badges & Source Node */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded text-[11px] font-mono font-semibold bg-amber/15 text-amber border border-amber/25">
                      {stage?.code ?? question.stageId}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[11px] bg-panel text-cyan border border-line">
                      {TYPE_LABELS[question.type]}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-red/10 text-red border border-red/25">
                      错 {record.wrongCount} 次
                    </span>
                    {record.resolved && (
                      <span className="px-2 py-0.5 rounded text-[11px] bg-green/10 text-green border border-green/25">
                        已掌握
                      </span>
                    )}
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

                {/* Prompt */}
                <div className="text-sm font-medium text-ink leading-relaxed">
                  {question.prompt}
                </div>

                {/* User's Last Answer & Correct Answer */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 rounded-lg bg-red/10 border border-red/25 text-red flex items-start gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                    <div>
                      <span className="font-semibold">上次作答：</span>
                      <span>{record.lastUserAnswer || '未作答'}</span>
                    </div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-green/10 border border-green/25 text-green flex items-start gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                    <div>
                      <span className="font-semibold">正确答案：</span>
                      <span>{formatCorrectAnswer(question)}</span>
                    </div>
                  </div>
                </div>

                {/* Expandable Explanation */}
                {isExpanded && (
                  <div className="p-3 rounded-lg bg-panel border border-line space-y-2 text-xs sm:text-sm text-ink/90">
                    <div className="font-semibold text-amber">工程解析</div>
                    <p className="leading-relaxed whitespace-pre-line">
                      {question.explanation}
                    </p>
                    {question.explanationFormulaLatex && (
                      <div className="p-2.5 rounded-lg bg-canvas border border-line">
                        <MathBlock tex={question.explanationFormulaLatex} />
                      </div>
                    )}
                  </div>
                )}

                {/* Action Row */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-line/70">
                  <button
                    type="button"
                    onClick={() => toggleExpand(question.id)}
                    className="inline-flex items-center gap-1 text-xs text-muted hover:text-ink transition-colors"
                  >
                    {isExpanded ? (
                      <>
                        <ChevronUp className="w-3.5 h-3.5" />
                        <span>收起解析</span>
                      </>
                    ) : (
                      <>
                        <ChevronDown className="w-3.5 h-3.5" />
                        <span>查看解析</span>
                      </>
                    )}
                  </button>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={record.addedToSrs}
                      onClick={() => void addWrongQuestionToSrs(question)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                        record.addedToSrs
                          ? 'border-green/30 bg-green/10 text-green cursor-default'
                          : 'border-cyan/30 bg-cyan/10 text-cyan hover:bg-cyan/20'
                      }`}
                    >
                      <Layers className="w-3.5 h-3.5" />
                      <span>
                        {record.addedToSrs ? '已加入闪卡' : '加入间隔重复闪卡'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        void resolveWrongQuestion(question.id, !record.resolved)
                      }
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                        record.resolved
                          ? 'border-line bg-panel text-muted hover:text-ink'
                          : 'border-green/40 bg-green/15 text-green hover:bg-green/25'
                      }`}
                    >
                      {record.resolved ? (
                        <>
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>恢复未掌握</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>标记已掌握</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
