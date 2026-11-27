import type {
  NodeId,
  NodeProgress,
  QuizAttempt,
  QuizQuestion,
  StageId
} from '../types';

export interface RadarDimension {
  key: string;
  label: string;
  score: number;
  progressPct: number;
  quizPct: number | null;
}

const PCB_EMC_NODES: NodeId[] = [
  's5-return-ground',
  's5-power-layout',
  's5-diff-impedance',
  's5-emc-debug'
];

function computeNodeSetScore(
  nodeIds: NodeId[],
  nodeProgress: Record<string, NodeProgress>
): number {
  if (nodeIds.length === 0) return 0;
  let total = 0;
  for (const id of nodeIds) {
    const p = nodeProgress[id];
    if (!p) continue;
    if (p.status === 'mastered') total += 1;
    else if (p.status === 'in_progress') total += 0.4;
  }
  return Math.round((total / nodeIds.length) * 100);
}

function computeQuizAccuracy(
  attempts: QuizAttempt[],
  predicate: (q: QuizQuestion) => boolean,
  questionMap: Map<string, QuizQuestion>
): number | null {
  let correct = 0;
  let total = 0;
  for (const att of attempts) {
    for (const d of att.details) {
      const q = questionMap.get(d.questionId);
      if (q && predicate(q)) {
        total += 1;
        if (d.correct) correct += 1;
      }
    }
  }
  if (total === 0) return null;
  return Math.round((correct / total) * 100);
}

function blendScore(progressPct: number, quizPct: number | null): number {
  if (quizPct === null) return Math.round(progressPct * 0.7);
  return Math.round(progressPct * 0.45 + quizPct * 0.55);
}

export function computeRadarDimensions(
  nodeProgress: Record<string, NodeProgress>,
  quizAttempts: QuizAttempt[],
  allQuestions: QuizQuestion[],
  stageNodeMap: Record<StageId, NodeId[]>
): RadarDimension[] {
  const questionMap = new Map<string, QuizQuestion>(
    allQuestions.map((q) => [q.id, q])
  );

  const s1Prog = computeNodeSetScore(stageNodeMap['stage-1'], nodeProgress);
  const s1Quiz = computeQuizAccuracy(quizAttempts, (q) => q.stageId === 'stage-1', questionMap);

  const s2Prog = computeNodeSetScore(stageNodeMap['stage-2'], nodeProgress);
  const s2Quiz = computeQuizAccuracy(quizAttempts, (q) => q.stageId === 'stage-2', questionMap);

  const s3Prog = computeNodeSetScore(stageNodeMap['stage-3'], nodeProgress);
  const s3Quiz = computeQuizAccuracy(quizAttempts, (q) => q.stageId === 'stage-3', questionMap);

  const s4Prog = computeNodeSetScore(stageNodeMap['stage-4'], nodeProgress);
  const s4Quiz = computeQuizAccuracy(quizAttempts, (q) => q.stageId === 'stage-4', questionMap);

  const s5PcbProg = computeNodeSetScore(PCB_EMC_NODES, nodeProgress);
  const s5PcbQuiz = computeQuizAccuracy(
    quizAttempts,
    (q) => PCB_EMC_NODES.includes(q.nodeId),
    questionMap
  );

  const labProg = computeNodeSetScore(['s5-lab-instruments'], nodeProgress);
  const labQuiz = computeQuizAccuracy(
    quizAttempts,
    (q) =>
      q.nodeId === 's5-lab-instruments' ||
      q.type === 'waveform' ||
      q.type === 'troubleshooting',
    questionMap
  );

  return [
    {
      key: 'components',
      label: '元器件本质',
      progressPct: s1Prog,
      quizPct: s1Quiz,
      score: blendScore(s1Prog, s1Quiz)
    },
    {
      key: 'analog',
      label: '模电信号链',
      progressPct: s2Prog,
      quizPct: s2Quiz,
      score: blendScore(s2Prog, s2Quiz)
    },
    {
      key: 'power',
      label: '电源与功率',
      progressPct: s3Prog,
      quizPct: s3Quiz,
      score: blendScore(s3Prog, s3Quiz)
    },
    {
      key: 'digital',
      label: '数字接口',
      progressPct: s4Prog,
      quizPct: s4Quiz,
      score: blendScore(s4Prog, s4Quiz)
    },
    {
      key: 'pcb-emc',
      label: 'PCB与EMC',
      progressPct: s5PcbProg,
      quizPct: s5PcbQuiz,
      score: blendScore(s5PcbProg, s5PcbQuiz)
    },
    {
      key: 'debug',
      label: '实测与排错',
      progressPct: labProg,
      quizPct: labQuiz,
      score: blendScore(labProg, labQuiz)
    }
  ];
}
