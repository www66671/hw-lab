import { STAGE_1_META, STAGE_1_NODES } from './stage1';
import { STAGE_2_META, STAGE_2_NODES } from './stage2';
import { STAGE_3_META, STAGE_3_NODES } from './stage3';
import { STAGE_4_META, STAGE_4_NODES } from './stage4';
import { STAGE_5_META, STAGE_5_NODES } from './stage5';
import { ALL_QUIZ_QUESTIONS } from '../quizzes';
import type {
  BuiltinFlashcard,
  CustomCurriculumModule,
  CustomFlashcard,
  KnowledgeNode,
  NodeId,
  NodeNote,
  NodeProgress,
  StageId,
  StageMeta,
  WrongQuestionRecord
} from '../../types';

export {
  STAGE_1_META,
  STAGE_1_NODES,
  STAGE_2_META,
  STAGE_2_NODES,
  STAGE_3_META,
  STAGE_3_NODES,
  STAGE_4_META,
  STAGE_4_NODES,
  STAGE_5_META,
  STAGE_5_NODES
};

export const ALL_STAGES: StageMeta[] = [
  STAGE_1_META,
  STAGE_2_META,
  STAGE_3_META,
  STAGE_4_META,
  STAGE_5_META
];

export const STAGE_META_MAP: Record<StageId, StageMeta> = {
  'stage-1': STAGE_1_META,
  'stage-2': STAGE_2_META,
  'stage-3': STAGE_3_META,
  'stage-4': STAGE_4_META,
  'stage-5': STAGE_5_META
};

export const STAGE_NODE_MAP: Record<StageId, NodeId[]> = {
  'stage-1': STAGE_1_META.nodeIds,
  'stage-2': STAGE_2_META.nodeIds,
  'stage-3': STAGE_3_META.nodeIds,
  'stage-4': STAGE_4_META.nodeIds,
  'stage-5': STAGE_5_META.nodeIds
};

export const ALL_NODES: KnowledgeNode[] = [
  ...STAGE_1_NODES,
  ...STAGE_2_NODES,
  ...STAGE_3_NODES,
  ...STAGE_4_NODES,
  ...STAGE_5_NODES
];

export const NODE_MAP: Record<NodeId, KnowledgeNode> = ALL_NODES.reduce(
  (acc, node) => {
    acc[node.id] = node;
    return acc;
  },
  {} as Record<NodeId, KnowledgeNode>
);

export function getNodeById(id: NodeId): KnowledgeNode {
  return NODE_MAP[id];
}

export function getStageById(id: StageId): StageMeta {
  return STAGE_META_MAP[id];
}

export function isNodeUnlocked(
  nodeId: NodeId,
  nodeProgress: Record<string, NodeProgress>,
  unlockMode: 'gated' | 'free'
): boolean {
  if (unlockMode === 'free') return true;
  const node = NODE_MAP[nodeId];
  if (!node || node.prerequisites.length === 0) return true;
  return node.prerequisites.every(
    (preId) => nodeProgress[preId]?.status === 'mastered'
  );
}

export const ALL_BUILTIN_FLASHCARDS: BuiltinFlashcard[] = ALL_NODES.flatMap(
  (n) => n.flashcards
);

export const BUILTIN_FLASHCARD_MAP: Record<string, BuiltinFlashcard> =
  ALL_BUILTIN_FLASHCARDS.reduce(
    (acc, card) => {
      acc[card.id] = card;
      return acc;
    },
    {} as Record<string, BuiltinFlashcard>
  );

export interface SearchResultItem {
  id: string;
  kind: 'node' | 'formula' | 'flashcard' | 'quiz' | 'wrong' | 'note' | 'custom-module';
  title: string;
  subtitle: string;
  badge: string;
  nodeId?: NodeId;
  stageId?: StageId;
  questionId?: string;
}

export function searchEverything(
  query: string,
  context: {
    notes: Record<string, NodeNote>;
    customFlashcards: CustomFlashcard[];
    wrongQuestions: Record<string, WrongQuestionRecord>;
    customModules: CustomCurriculumModule[];
  }
): SearchResultItem[] {
  const q = query.trim().toLowerCase();
  if (!q) {
    // Return helpful quick-jump items when empty
    return ALL_NODES.slice(0, 8).map((n) => ({
      id: `node-${n.id}`,
      kind: 'node',
      title: n.title,
      subtitle: n.subtitle,
      badge: STAGE_META_MAP[n.stageId].code,
      nodeId: n.id,
      stageId: n.stageId
    }));
  }

  const results: SearchResultItem[] = [];

  for (const node of ALL_NODES) {
    const stageCode = STAGE_META_MAP[node.stageId].code;
    const textHit =
      node.title.toLowerCase().includes(q) ||
      node.subtitle.toLowerCase().includes(q) ||
      node.intuition.toLowerCase().includes(q) ||
      node.tags.some((t) => t.toLowerCase().includes(q));

    if (textHit) {
      results.push({
        id: `node-${node.id}`,
        kind: 'node',
        title: node.title,
        subtitle: node.subtitle,
        badge: `${stageCode} 节点`,
        nodeId: node.id,
        stageId: node.stageId
      });
    }

    for (const f of node.formulas) {
      if (
        f.name.toLowerCase().includes(q) ||
        f.latex.toLowerCase().includes(q) ||
        f.variables.some((v) => v.meaning.toLowerCase().includes(q) || v.symbol.toLowerCase().includes(q))
      ) {
        results.push({
          id: `formula-${node.id}-${f.name}`,
          kind: 'formula',
          title: f.name,
          subtitle: `${node.title} · ${f.latex.slice(0, 60)}`,
          badge: '公式',
          nodeId: node.id,
          stageId: node.stageId
        });
      }
    }

    for (const fc of node.flashcards) {
      if (
        fc.front.toLowerCase().includes(q) ||
        fc.back.toLowerCase().includes(q)
      ) {
        results.push({
          id: `fc-${fc.id}`,
          kind: 'flashcard',
          title: fc.front.slice(0, 56),
          subtitle: `${node.title} · ${fc.back.slice(0, 60)}`,
          badge: '闪卡',
          nodeId: node.id,
          stageId: node.stageId
        });
      }
    }
  }

  for (const cf of context.customFlashcards) {
    if (
      cf.front.toLowerCase().includes(q) ||
      cf.back.toLowerCase().includes(q) ||
      cf.tags.some((t) => t.toLowerCase().includes(q))
    ) {
      results.push({
        id: `cfc-${cf.id}`,
        kind: 'flashcard',
        title: cf.front.slice(0, 56),
        subtitle: `自建闪卡 · ${cf.back.slice(0, 60)}`,
        badge: '自建卡',
        stageId: cf.stageId,
        nodeId: cf.nodeId as NodeId | undefined
      });
    }
  }

  for (const note of Object.values(context.notes)) {
    if (note.content && note.content.toLowerCase().includes(q)) {
      const node = NODE_MAP[note.nodeId as NodeId];
      results.push({
        id: `note-${note.nodeId}`,
        kind: 'note',
        title: `笔记：${node?.title ?? note.nodeId}`,
        subtitle: note.content.replace(/\s+/g, ' ').slice(0, 72),
        badge: '笔记',
        nodeId: note.nodeId as NodeId,
        stageId: node?.stageId
      });
    }
  }

  for (const mod of context.customModules) {
    if (
      mod.title.toLowerCase().includes(q) ||
      mod.subtitle.toLowerCase().includes(q) ||
      mod.markdownContent.toLowerCase().includes(q)
    ) {
      results.push({
        id: `cmod-${mod.id}`,
        kind: 'custom-module',
        title: mod.title,
        subtitle: mod.subtitle || '自定义扩展课程模块',
        badge: '扩展课',
        stageId: mod.stageId
      });
    }
  }

  for (const question of ALL_QUIZ_QUESTIONS) {
    const isWrong = Boolean(context.wrongQuestions[question.id] && !context.wrongQuestions[question.id].resolved);
    if (
      question.prompt.toLowerCase().includes(q) ||
      question.explanation.toLowerCase().includes(q) ||
      question.tags.some((t) => t.toLowerCase().includes(q))
    ) {
      results.push({
        id: `quiz-${question.id}`,
        kind: isWrong ? 'wrong' : 'quiz',
        title: question.prompt.slice(0, 64),
        subtitle: `${NODE_MAP[question.nodeId]?.title ?? question.nodeId} · ${question.type}`,
        badge: isWrong ? '错题' : '题库',
        nodeId: question.nodeId,
        stageId: question.stageId,
        questionId: question.id
      });
    }
  }

  return results.slice(0, 30);
}
