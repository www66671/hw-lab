export type StageId = 'stage-1' | 'stage-2' | 'stage-3' | 'stage-4' | 'stage-5';

export type NodeId =
  | 's1-resistor'
  | 's1-capacitor'
  | 's1-inductor'
  | 's1-diode'
  | 's1-transistor'
  | 's2-opamp-nonideal'
  | 's2-opamp-topo'
  | 's2-active-filter'
  | 's2-adc-sampling'
  | 's2-vref-noise'
  | 's3-ldo'
  | 's3-dcdc-topo'
  | 's3-ccm-dcm'
  | 's3-gate-loss'
  | 's3-loop-protect'
  | 's4-mcu-min'
  | 's4-level-pull'
  | 's4-uart-i2c'
  | 's4-spi-diff'
  | 's4-esd-tvs'
  | 's5-return-ground'
  | 's5-power-layout'
  | 's5-diff-impedance'
  | 's5-emc-debug'
  | 's5-lab-instruments';

export type DiagramId = NodeId;

export type QuizWaveformId =
  | 'wf-rc-undershoot'
  | 'wf-cap-srf'
  | 'wf-opamp-slew'
  | 'wf-adc-aliasing'
  | 'wf-buck-dcm'
  | 'wf-mosfet-miller'
  | 'wf-i2c-sharkfin'
  | 'wf-spi-ringing'
  | 'wf-ripple-probe'
  | 'wf-ldo-dropout';

export type LabId = 'rc-rlc' | 'dcdc' | 'mosfet' | 'calc';

export type CalcTabId = 'divider' | 'pcb' | 'led' | 'thermal' | 'db';

export type NavTab = 'roadmap' | 'review' | 'lab' | 'quiz' | 'profile';

export interface FormulaVariable {
  symbol: string;
  meaning: string;
  unit: string;
}

export interface FormulaItem {
  name: string;
  latex: string;
  variables: FormulaVariable[];
  note?: string;
}

export interface PrincipleSection {
  heading: string;
  body: string;
  keyPoints: string[];
  table?: {
    headers: string[];
    rows: string[][];
  };
}

export interface PitfallItem {
  title: string;
  mistake: string;
  solution: string;
  severity: 'critical' | 'warning' | 'tip';
}

export interface LinkedLabConfig {
  labId: LabId;
  calcTab?: CalcTabId;
  preset?: Record<string, number | string>;
  label: string;
  description: string;
}

export interface BuiltinFlashcard {
  id: string;
  nodeId: NodeId;
  stageId: StageId;
  category: 'concept' | 'formula' | 'selection' | 'waveform';
  front: string;
  back: string;
  formulaLatex?: string;
  hint?: string;
}

export interface KnowledgeNode {
  id: NodeId;
  stageId: StageId;
  order: number;
  title: string;
  subtitle: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
  estimatedMinutes: number;
  prerequisites: NodeId[];
  tags: string[];
  intuition: string;
  principles: PrincipleSection[];
  formulas: FormulaItem[];
  diagram: {
    type: DiagramId;
    title: string;
    caption: string;
  };
  pitfalls: PitfallItem[];
  linkedLab: LinkedLabConfig;
  flashcards: BuiltinFlashcard[];
}

export interface StageMeta {
  id: StageId;
  code: string;
  title: string;
  subtitle: string;
  description: string;
  color: string;
  nodeIds: NodeId[];
}

export type QuizQuestionType =
  | 'single'
  | 'multiple'
  | 'calculation'
  | 'waveform'
  | 'troubleshooting';

export interface QuizQuestion {
  id: string;
  nodeId: NodeId;
  stageId: StageId;
  type: QuizQuestionType;
  difficulty: 1 | 2 | 3;
  prompt: string;
  scenario?: {
    symptom: string;
    measurements: string[];
    conditions: string;
  };
  waveformId?: QuizWaveformId;
  formulaHintLatex?: string;
  options?: { id: string; text: string }[];
  correctOptionIds?: string[];
  numericAnswer?: {
    value: number;
    tolerancePercent: number;
    unit: string;
    displayAnswer: string;
  };
  explanation: string;
  explanationFormulaLatex?: string;
  tags: string[];
}

export interface NodeProgress {
  nodeId: string;
  status: 'not_started' | 'in_progress' | 'mastered';
  completedAt?: number;
  lastVisitedAt: number;
  selfCheckPassed: boolean;
  timeSpentSec: number;
}

export type SrsRating = 1 | 2 | 3 | 4;

export interface FlashcardState {
  cardId: string;
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  lapses: number;
  dueDate: string;
  lastReviewedAt?: number;
  state: 'new' | 'learning' | 'review' | 'relearning';
}

export interface CustomFlashcard {
  id: string;
  nodeId?: string;
  stageId: StageId;
  front: string;
  back: string;
  formulaLatex?: string;
  tags: string[];
  createdAt: number;
  updatedAt: number;
}

export interface NodeNote {
  nodeId: string;
  content: string;
  updatedAt: number;
}

export interface WrongQuestionRecord {
  questionId: string;
  nodeId: NodeId;
  stageId: StageId;
  wrongCount: number;
  lastWrongAt: number;
  resolved: boolean;
  addedToSrs: boolean;
  lastUserAnswer: string;
}

export interface QuizAttempt {
  id: string;
  mode: 'stage' | 'weak' | 'mock' | 'wrong-drill' | 'inline';
  stageId?: StageId;
  score: number;
  total: number;
  accuracy: number;
  durationSec: number;
  completedAt: number;
  details: { questionId: string; correct: boolean }[];
}

export interface DailyStudyLog {
  date: string;
  studyMinutes: number;
  cardsReviewed: number;
  nodesCompleted: number;
  quizzesTaken: number;
  pomodoroCount: number;
}

export interface CustomCurriculumModule {
  id: string;
  stageId: StageId;
  title: string;
  subtitle: string;
  markdownContent: string;
  tags: string[];
  createdAt: number;
  updatedAt: number;
}

export interface GistSyncConfig {
  token: string;
  gistId: string;
  lastSyncAt?: number;
  autoSync: boolean;
}

export interface UserSettings {
  theme: 'dark' | 'light';
  unlockMode: 'gated' | 'free';
  dailyGoalMinutes: number;
  paceMode: 'steady' | 'standard' | 'intensive';
  pomodoroWorkMin: number;
  pomodoroBreakMin: number;
  gist: GistSyncConfig;
}

export interface SyncPayload {
  schemaVersion: 1;
  exportedAt: number;
  deviceId: string;
  nodeProgress: NodeProgress[];
  flashcardStates: FlashcardState[];
  customFlashcards: CustomFlashcard[];
  notes: NodeNote[];
  wrongQuestions: WrongQuestionRecord[];
  quizAttempts: QuizAttempt[];
  dailyLogs: DailyStudyLog[];
  customModules: CustomCurriculumModule[];
  settings: Omit<UserSettings, 'gist'>;
}
