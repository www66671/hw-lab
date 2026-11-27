import Dexie, { type Table } from 'dexie';
import type {
  CustomCurriculumModule,
  CustomFlashcard,
  DailyStudyLog,
  FlashcardState,
  NodeNote,
  NodeProgress,
  QuizAttempt,
  SyncPayload,
  UserSettings,
  WrongQuestionRecord
} from '../types';

export interface KvSettingRecord {
  key: string;
  value: unknown;
}

export const DEFAULT_SETTINGS: UserSettings = {
  theme: 'dark',
  unlockMode: 'free',
  dailyGoalMinutes: 30,
  paceMode: 'standard',
  pomodoroWorkMin: 25,
  pomodoroBreakMin: 5,
  gist: {
    token: '',
    gistId: '',
    autoSync: false
  }
};

export class HWLabDatabase extends Dexie {
  nodeProgress!: Table<NodeProgress, string>;
  flashcardStates!: Table<FlashcardState, string>;
  customFlashcards!: Table<CustomFlashcard, string>;
  notes!: Table<NodeNote, string>;
  wrongQuestions!: Table<WrongQuestionRecord, string>;
  quizAttempts!: Table<QuizAttempt, string>;
  dailyLogs!: Table<DailyStudyLog, string>;
  customModules!: Table<CustomCurriculumModule, string>;
  kvSettings!: Table<KvSettingRecord, string>;

  constructor() {
    super('HWLabDB');
    this.version(1).stores({
      nodeProgress: 'nodeId, status, lastVisitedAt',
      flashcardStates: 'cardId, dueDate, state',
      customFlashcards: 'id, stageId, nodeId, updatedAt',
      notes: 'nodeId, updatedAt',
      wrongQuestions: 'questionId, stageId, nodeId, resolved, lastWrongAt',
      quizAttempts: 'id, mode, stageId, completedAt',
      dailyLogs: 'date',
      customModules: 'id, stageId, updatedAt',
      kvSettings: 'key'
    });
  }
}

export const db = new HWLabDatabase();

export async function getOrCreateDeviceId(): Promise<string> {
  const existing = await db.kvSettings.get('deviceId');
  if (existing && typeof existing.value === 'string' && existing.value.length > 0) {
    return existing.value;
  }
  const id = `hw-${Math.random().toString(36).slice(2, 10)}-${Date.now().toString(36)}`;
  await db.kvSettings.put({ key: 'deviceId', value: id });
  return id;
}

export async function loadSettings(): Promise<UserSettings> {
  const rec = await db.kvSettings.get('userSettings');
  if (!rec || typeof rec.value !== 'object' || rec.value === null) {
    return DEFAULT_SETTINGS;
  }
  const raw = rec.value as Partial<UserSettings>;
  return {
    ...DEFAULT_SETTINGS,
    ...raw,
    gist: {
      ...DEFAULT_SETTINGS.gist,
      ...(raw.gist ?? {})
    }
  };
}

export async function saveSettings(settings: UserSettings): Promise<void> {
  await db.kvSettings.put({ key: 'userSettings', value: settings });
}

export async function buildSyncSnapshot(settings: UserSettings): Promise<SyncPayload> {
  const [
    deviceId,
    nodeProgress,
    flashcardStates,
    customFlashcards,
    notes,
    wrongQuestions,
    quizAttempts,
    dailyLogs,
    customModules
  ] = await Promise.all([
    getOrCreateDeviceId(),
    db.nodeProgress.toArray(),
    db.flashcardStates.toArray(),
    db.customFlashcards.toArray(),
    db.notes.toArray(),
    db.wrongQuestions.toArray(),
    db.quizAttempts.toArray(),
    db.dailyLogs.toArray(),
    db.customModules.toArray()
  ]);

  const { gist: _ignoredGist, ...syncableSettings } = settings;
  return {
    schemaVersion: 1,
    exportedAt: Date.now(),
    deviceId,
    nodeProgress,
    flashcardStates,
    customFlashcards,
    notes,
    wrongQuestions,
    quizAttempts,
    dailyLogs,
    customModules,
    settings: syncableSettings
  };
}

export async function writeFullSyncSnapshot(
  payload: SyncPayload,
  currentGistConfig: UserSettings['gist']
): Promise<UserSettings> {
  const nextSettings: UserSettings = {
    ...DEFAULT_SETTINGS,
    ...payload.settings,
    gist: currentGistConfig
  };

  await db.transaction(
    'rw',
    [
      db.nodeProgress,
      db.flashcardStates,
      db.customFlashcards,
      db.notes,
      db.wrongQuestions,
      db.quizAttempts,
      db.dailyLogs,
      db.customModules,
      db.kvSettings
    ],
    async () => {
      await Promise.all([
        db.nodeProgress.clear(),
        db.flashcardStates.clear(),
        db.customFlashcards.clear(),
        db.notes.clear(),
        db.wrongQuestions.clear(),
        db.quizAttempts.clear(),
        db.dailyLogs.clear(),
        db.customModules.clear()
      ]);

      if (payload.nodeProgress.length) await db.nodeProgress.bulkPut(payload.nodeProgress);
      if (payload.flashcardStates.length) await db.flashcardStates.bulkPut(payload.flashcardStates);
      if (payload.customFlashcards.length) await db.customFlashcards.bulkPut(payload.customFlashcards);
      if (payload.notes.length) await db.notes.bulkPut(payload.notes);
      if (payload.wrongQuestions.length) await db.wrongQuestions.bulkPut(payload.wrongQuestions);
      if (payload.quizAttempts.length) await db.quizAttempts.bulkPut(payload.quizAttempts);
      if (payload.dailyLogs.length) await db.dailyLogs.bulkPut(payload.dailyLogs);
      if (payload.customModules.length) await db.customModules.bulkPut(payload.customModules);
      await db.kvSettings.put({ key: 'userSettings', value: nextSettings });
    }
  );

  return nextSettings;
}
