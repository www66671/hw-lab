import type { NodeId, QuizQuestion, StageId } from '../../types';
import { STAGE_1_2_QUESTIONS } from './stage1_2_quiz';
import { STAGE_3_5_QUESTIONS } from './stage3_5_quiz';

export { STAGE_1_2_QUESTIONS } from './stage1_2_quiz';
export { STAGE_3_5_QUESTIONS } from './stage3_5_quiz';

export const ALL_QUIZ_QUESTIONS: QuizQuestion[] = [
  ...STAGE_1_2_QUESTIONS,
  ...STAGE_3_5_QUESTIONS,
];

const ALL_STAGES: StageId[] = [
  'stage-1',
  'stage-2',
  'stage-3',
  'stage-4',
  'stage-5',
];

export type SmartPaperMode = 'stage' | 'weak' | 'wrong-drill' | 'mock';

export interface SmartPaperParams {
  mode: SmartPaperMode;
  stageId?: StageId;
  wrongIds?: string[];
  masteredNodeIds?: string[];
  count?: number;
}

/**
 * Non-mutating Fisher-Yates shuffle.
 */
function shuffleArray<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = copy[i];
    copy[i] = copy[j];
    copy[j] = temp;
  }
  return copy;
}

export function getQuestionsByNode(nodeId: NodeId): QuizQuestion[] {
  return ALL_QUIZ_QUESTIONS.filter((q) => q.nodeId === nodeId);
}

export function getQuestionsByStage(stageId: StageId): QuizQuestion[] {
  return ALL_QUIZ_QUESTIONS.filter((q) => q.stageId === stageId);
}

/**
 * Build a tailored quiz paper according to training mode:
 * - 'stage': filters by stageId, returns up to count (default 10) shuffled questions.
 * - 'weak': prioritizes wrongIds -> unmastered nodes -> troubleshooting/waveform -> rest (default 12).
 * - 'wrong-drill': drills wrongIds (falls back to troubleshooting questions if wrongIds is empty).
 * - 'mock': balanced stratified sample across all 5 stages (default 15, 3 per stage).
 */
export function buildSmartPaper({
  mode,
  stageId,
  wrongIds = [],
  masteredNodeIds = [],
  count,
}: SmartPaperParams): QuizQuestion[] {
  if (mode === 'stage') {
    const limit = Math.max(1, count ?? 10);
    const pool = stageId
      ? ALL_QUIZ_QUESTIONS.filter((q) => q.stageId === stageId)
      : ALL_QUIZ_QUESTIONS;
    return shuffleArray(pool).slice(0, limit);
  }

  if (mode === 'wrong-drill') {
    const wrongSet = new Set(wrongIds);
    const matched = ALL_QUIZ_QUESTIONS.filter((q) => wrongSet.has(q.id));
    if (matched.length > 0) {
      const limit = count !== undefined ? Math.max(1, count) : matched.length;
      return shuffleArray(matched).slice(0, limit);
    }
    const fallback = ALL_QUIZ_QUESTIONS.filter(
      (q) => q.type === 'troubleshooting'
    );
    const limit = Math.max(1, count ?? fallback.length);
    return shuffleArray(fallback).slice(0, limit);
  }

  if (mode === 'mock') {
    const limit = Math.max(1, count ?? 15);
    const basePerStage = Math.floor(limit / ALL_STAGES.length);
    const remainder = limit % ALL_STAGES.length;
    const stageOrder = shuffleArray(ALL_STAGES);

    const picked: QuizQuestion[] = [];
    const usedIds = new Set<string>();

    stageOrder.forEach((sId, idx) => {
      const quota = basePerStage + (idx < remainder ? 1 : 0);
      if (quota <= 0) return;
      const stagePool = shuffleArray(
        ALL_QUIZ_QUESTIONS.filter((q) => q.stageId === sId)
      );
      for (const q of stagePool.slice(0, quota)) {
        picked.push(q);
        usedIds.add(q.id);
      }
    });

    if (picked.length < limit) {
      const rest = shuffleArray(
        ALL_QUIZ_QUESTIONS.filter((q) => !usedIds.has(q.id))
      );
      picked.push(...rest.slice(0, limit - picked.length));
    }

    return shuffleArray(picked).slice(0, limit);
  }

  // mode === 'weak'
  const limit = Math.max(1, count ?? 12);
  const wrongSet = new Set(wrongIds);
  const masteredSet = new Set(masteredNodeIds);

  const tierWrong: QuizQuestion[] = [];
  const tierUnmastered: QuizQuestion[] = [];
  const tierDiagnostic: QuizQuestion[] = [];
  const tierOthers: QuizQuestion[] = [];

  for (const q of ALL_QUIZ_QUESTIONS) {
    if (wrongSet.has(q.id)) {
      tierWrong.push(q);
    } else if (!masteredSet.has(q.nodeId)) {
      tierUnmastered.push(q);
    } else if (q.type === 'troubleshooting' || q.type === 'waveform') {
      tierDiagnostic.push(q);
    } else {
      tierOthers.push(q);
    }
  }

  // Within unmastered nodes, keep diagnostic (troubleshooting/waveform) slightly prioritized
  const unmasteredDiag = shuffleArray(
    tierUnmastered.filter(
      (q) => q.type === 'troubleshooting' || q.type === 'waveform'
    )
  );
  const unmasteredRest = shuffleArray(
    tierUnmastered.filter(
      (q) => q.type !== 'troubleshooting' && q.type !== 'waveform'
    )
  );

  const ordered = [
    ...shuffleArray(tierWrong),
    ...unmasteredDiag,
    ...unmasteredRest,
    ...shuffleArray(tierDiagnostic),
    ...shuffleArray(tierOthers),
  ];

  return ordered.slice(0, limit);
}

/**
 * Grade a user answer against a QuizQuestion.
 * - 'calculation': numeric comparison within numericAnswer.tolerancePercent (or <= 1e-6 when target === 0).
 * - Choice types ('single' | 'multiple' | 'waveform' | 'troubleshooting'): exact sorted option ID set match.
 */
export function gradeQuestion(
  q: QuizQuestion,
  answer: string[] | number | string
): boolean {
  if (q.type === 'calculation') {
    if (!q.numericAnswer) return false;
    const raw =
      typeof answer === 'number'
        ? answer
        : Array.isArray(answer)
          ? parseFloat(String(answer[0] ?? '').trim())
          : parseFloat(String(answer).trim());

    if (Number.isNaN(raw) || !Number.isFinite(raw)) {
      return false;
    }

    const { value, tolerancePercent } = q.numericAnswer;
    if (value === 0) {
      return Math.abs(raw) <= 1e-6;
    }

    const maxDelta = Math.abs(value) * (tolerancePercent / 100);
    return Math.abs(raw - value) <= maxDelta;
  }

  let normalized: string[];
  if (Array.isArray(answer)) {
    normalized = answer.map((item) => String(item).trim()).filter(Boolean);
  } else if (typeof answer === 'string') {
    const trimmed = answer.trim();
    normalized =
      trimmed.length === 0
        ? []
        : trimmed
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean);
  } else {
    normalized = [String(answer)];
  }

  const userSorted = Array.from(new Set(normalized)).sort();
  const targetSorted = Array.from(new Set(q.correctOptionIds ?? [])).sort();

  if (targetSorted.length === 0 || userSorted.length !== targetSorted.length) {
    return false;
  }

  return userSorted.every((id, index) => id === targetSorted[index]);
}
