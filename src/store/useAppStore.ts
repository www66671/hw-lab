import { create } from 'zustand';
import {
  buildSyncSnapshot,
  db,
  DEFAULT_SETTINGS,
  loadSettings,
  saveSettings,
  writeFullSyncSnapshot
} from '../db/database';
import {
  bidirectionalGistSync,
  downloadSyncJson,
  mergeSyncPayloads,
  pullFromGist,
  pushToGist
} from '../services/gistSync';
import {
  createInitialFlashcardState,
  getTodayDateStr,
  reviewCardSm2
} from '../utils/sm2';
import type {
  CalcTabId,
  CustomCurriculumModule,
  CustomFlashcard,
  DailyStudyLog,
  FlashcardState,
  LabId,
  LinkedLabConfig,
  NavTab,
  NodeId,
  NodeNote,
  NodeProgress,
  QuizAttempt,
  QuizQuestion,
  SrsRating,
  SyncPayload,
  UserSettings,
  WrongQuestionRecord
} from '../types';

export interface PomodoroState {
  running: boolean;
  mode: 'work' | 'break';
  secondsLeft: number;
  completedToday: number;
}

export interface AppState {
  hydrated: boolean;
  activeTab: NavTab;
  selectedNodeId: NodeId | null;
  activeLabId: LabId;
  activeCalcTab: CalcTabId;
  labPreset: Record<string, number | string> | undefined;
  rightPanelTab: 'lab' | 'notes' | 'calc';
  rightPanelOpen: boolean;
  leftSidebarOpen: boolean;
  searchOpen: boolean;
  settings: UserSettings;
  nodeProgress: Record<string, NodeProgress>;
  flashcardStates: Record<string, FlashcardState>;
  customFlashcards: CustomFlashcard[];
  notes: Record<string, NodeNote>;
  wrongQuestions: Record<string, WrongQuestionRecord>;
  quizAttempts: QuizAttempt[];
  dailyLogs: Record<string, DailyStudyLog>;
  customModules: CustomCurriculumModule[];
  pomodoro: PomodoroState;

  hydrate: () => Promise<void>;
  setActiveTab: (tab: NavTab) => void;
  selectNode: (nodeId: NodeId | null) => void;
  visitNode: (nodeId: NodeId) => Promise<void>;
  markNodeMastered: (nodeId: NodeId, mastered?: boolean) => Promise<void>;
  saveNote: (nodeId: NodeId, content: string) => Promise<void>;
  rateFlashcard: (cardId: string, rating: SrsRating) => Promise<void>;
  addCustomFlashcard: (
    card: Omit<CustomFlashcard, 'id' | 'createdAt' | 'updatedAt'>
  ) => Promise<CustomFlashcard>;
  updateCustomFlashcard: (
    id: string,
    patch: Partial<
      Pick<CustomFlashcard, 'front' | 'back' | 'formulaLatex' | 'stageId' | 'nodeId' | 'tags'>
    >
  ) => Promise<void>;
  deleteCustomFlashcard: (id: string) => Promise<void>;
  recordQuizAttempt: (
    attempt: Omit<QuizAttempt, 'id' | 'completedAt'>
  ) => Promise<QuizAttempt>;
  recordWrongQuestion: (q: QuizQuestion, userAnswerText: string) => Promise<void>;
  resolveWrongQuestion: (questionId: string, resolved?: boolean) => Promise<void>;
  addWrongQuestionToSrs: (q: QuizQuestion) => Promise<void>;
  addCustomModule: (
    mod: Omit<CustomCurriculumModule, 'id' | 'createdAt' | 'updatedAt'>
  ) => Promise<CustomCurriculumModule>;
  deleteCustomModule: (id: string) => Promise<void>;
  logStudyMinutes: (
    minutes: number,
    extra?: { pomodoroCount?: number }
  ) => Promise<void>;
  updateSettings: (patch: Partial<UserSettings>) => Promise<void>;
  toggleTheme: () => Promise<void>;
  setRightPanelTab: (tab: 'lab' | 'notes' | 'calc') => void;
  setRightPanelOpen: (open: boolean) => void;
  setLeftSidebarOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
  setActiveLabId: (labId: LabId) => void;
  setActiveCalcTab: (tab: CalcTabId) => void;
  openLabWithPreset: (config: LinkedLabConfig) => void;
  pomodoroStartPause: () => void;
  pomodoroReset: () => void;
  pomodoroSwitchMode: (mode: 'work' | 'break') => void;
  pomodoroTick: () => void;
  exportBackupJson: () => Promise<void>;
  applyImportedPayload: (
    payload: SyncPayload,
    mode: 'merge' | 'overwrite'
  ) => Promise<void>;
  syncWithGist: (
    mode: 'bidirectional' | 'push' | 'pull'
  ) => Promise<{ gistId: string; message: string }>;
}

function applyThemeClass(theme: 'dark' | 'light'): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (theme === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', theme === 'dark' ? '#0B0F14' : '#F8FAFC');
  }
}

function emptyDailyLog(date: string): DailyStudyLog {
  return {
    date,
    studyMinutes: 0,
    cardsReviewed: 0,
    nodesCompleted: 0,
    quizzesTaken: 0,
    pomodoroCount: 0
  };
}

async function upsertTodayLog(
  currentMap: Record<string, DailyStudyLog>,
  updater: (prev: DailyStudyLog) => DailyStudyLog
): Promise<Record<string, DailyStudyLog>> {
  const today = getTodayDateStr();
  const prev = currentMap[today] ?? emptyDailyLog(today);
  const next = updater(prev);
  await db.dailyLogs.put(next);
  return {
    ...currentMap,
    [today]: next
  };
}

function arrayToRecord<T>(items: T[], getKey: (item: T) => string): Record<string, T> {
  const rec: Record<string, T> = {};
  for (const item of items) {
    rec[getKey(item)] = item;
  }
  return rec;
}

export const useAppStore = create<AppState>((set, get) => ({
  hydrated: false,
  activeTab: 'roadmap',
  selectedNodeId: null,
  activeLabId: 'rc-rlc',
  activeCalcTab: 'divider',
  labPreset: undefined,
  rightPanelTab: 'lab',
  rightPanelOpen: true,
  leftSidebarOpen: true,
  searchOpen: false,
  settings: DEFAULT_SETTINGS,
  nodeProgress: {},
  flashcardStates: {},
  customFlashcards: [],
  notes: {},
  wrongQuestions: {},
  quizAttempts: [],
  dailyLogs: {},
  customModules: [],
  pomodoro: {
    running: false,
    mode: 'work',
    secondsLeft: DEFAULT_SETTINGS.pomodoroWorkMin * 60,
    completedToday: 0
  },

  hydrate: async () => {
    const [
      settings,
      progressArr,
      cardStatesArr,
      customCardsArr,
      notesArr,
      wrongArr,
      attemptsArr,
      logsArr,
      modulesArr
    ] = await Promise.all([
      loadSettings(),
      db.nodeProgress.toArray(),
      db.flashcardStates.toArray(),
      db.customFlashcards.orderBy('updatedAt').reverse().toArray(),
      db.notes.toArray(),
      db.wrongQuestions.toArray(),
      db.quizAttempts.orderBy('completedAt').reverse().toArray(),
      db.dailyLogs.toArray(),
      db.customModules.orderBy('updatedAt').reverse().toArray()
    ]);

    applyThemeClass(settings.theme);

    const dailyLogs = arrayToRecord(logsArr, (x) => x.date);
    const todayLog = dailyLogs[getTodayDateStr()];

    set({
      hydrated: true,
      settings,
      nodeProgress: arrayToRecord(progressArr, (x) => x.nodeId),
      flashcardStates: arrayToRecord(cardStatesArr, (x) => x.cardId),
      customFlashcards: customCardsArr,
      notes: arrayToRecord(notesArr, (x) => x.nodeId),
      wrongQuestions: arrayToRecord(wrongArr, (x) => x.questionId),
      quizAttempts: attemptsArr,
      dailyLogs,
      customModules: modulesArr,
      pomodoro: {
        running: false,
        mode: 'work',
        secondsLeft: settings.pomodoroWorkMin * 60,
        completedToday: todayLog?.pomodoroCount ?? 0
      }
    });
  },

  setActiveTab: (tab) => set({ activeTab: tab }),

  selectNode: (nodeId) => {
    set({ selectedNodeId: nodeId, activeTab: 'roadmap' });
    if (nodeId) {
      void get().visitNode(nodeId);
    }
  },

  visitNode: async (nodeId) => {
    const existing = get().nodeProgress[nodeId];
    const next: NodeProgress = existing
      ? { ...existing, lastVisitedAt: Date.now() }
      : {
          nodeId,
          status: 'in_progress',
          lastVisitedAt: Date.now(),
          selfCheckPassed: false,
          timeSpentSec: 0
        };
    await db.nodeProgress.put(next);
    set((s) => ({
      nodeProgress: { ...s.nodeProgress, [nodeId]: next }
    }));
  },

  markNodeMastered: async (nodeId, mastered = true) => {
    const existing = get().nodeProgress[nodeId];
    const wasMastered = existing?.status === 'mastered';
    const next: NodeProgress = {
      nodeId,
      status: mastered ? 'mastered' : 'in_progress',
      completedAt: mastered ? Date.now() : undefined,
      lastVisitedAt: Date.now(),
      selfCheckPassed: mastered ? true : existing?.selfCheckPassed ?? false,
      timeSpentSec: existing?.timeSpentSec ?? 0
    };
    await db.nodeProgress.put(next);

    let dailyLogs = get().dailyLogs;
    if (mastered && !wasMastered) {
      dailyLogs = await upsertTodayLog(dailyLogs, (log) => ({
        ...log,
        nodesCompleted: log.nodesCompleted + 1,
        studyMinutes: log.studyMinutes + 5
      }));
    }

    set((s) => ({
      nodeProgress: { ...s.nodeProgress, [nodeId]: next },
      dailyLogs
    }));
  },

  saveNote: async (nodeId, content) => {
    const note: NodeNote = {
      nodeId,
      content,
      updatedAt: Date.now()
    };
    await db.notes.put(note);
    set((s) => ({
      notes: { ...s.notes, [nodeId]: note }
    }));
  },

  rateFlashcard: async (cardId, rating) => {
    const prev =
      get().flashcardStates[cardId] ?? createInitialFlashcardState(cardId);
    const next = reviewCardSm2(prev, rating);
    await db.flashcardStates.put(next);

    const dailyLogs = await upsertTodayLog(get().dailyLogs, (log) => ({
      ...log,
      cardsReviewed: log.cardsReviewed + 1,
      studyMinutes: log.studyMinutes + 1
    }));

    set((s) => ({
      flashcardStates: { ...s.flashcardStates, [cardId]: next },
      dailyLogs
    }));
  },

  addCustomFlashcard: async (card) => {
    const now = Date.now();
    const created: CustomFlashcard = {
      ...card,
      id: `cfc-${now}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: now,
      updatedAt: now
    };
    await db.customFlashcards.put(created);
    set((s) => ({
      customFlashcards: [created, ...s.customFlashcards]
    }));
    return created;
  },

  updateCustomFlashcard: async (id, patch) => {
    const existing = get().customFlashcards.find((c) => c.id === id);
    if (!existing) return;
    const updated: CustomFlashcard = {
      ...existing,
      ...patch,
      updatedAt: Date.now()
    };
    await db.customFlashcards.put(updated);
    set((s) => ({
      customFlashcards: s.customFlashcards.map((c) => (c.id === id ? updated : c))
    }));
  },

  deleteCustomFlashcard: async (id) => {
    await db.customFlashcards.delete(id);
    await db.flashcardStates.delete(id);
    set((s) => {
      const nextStates = { ...s.flashcardStates };
      delete nextStates[id];
      return {
        customFlashcards: s.customFlashcards.filter((c) => c.id !== id),
        flashcardStates: nextStates
      };
    });
  },

  recordQuizAttempt: async (attempt) => {
    const full: QuizAttempt = {
      ...attempt,
      id: `qa-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      completedAt: Date.now()
    };
    await db.quizAttempts.put(full);

    const mins = Math.max(1, Math.round(attempt.durationSec / 60));
    const dailyLogs = await upsertTodayLog(get().dailyLogs, (log) => ({
      ...log,
      quizzesTaken: log.quizzesTaken + 1,
      studyMinutes: log.studyMinutes + mins
    }));

    set((s) => ({
      quizAttempts: [full, ...s.quizAttempts],
      dailyLogs
    }));
    return full;
  },

  recordWrongQuestion: async (q, userAnswerText) => {
    const existing = get().wrongQuestions[q.id];
    const next: WrongQuestionRecord = {
      questionId: q.id,
      nodeId: q.nodeId,
      stageId: q.stageId,
      wrongCount: (existing?.wrongCount ?? 0) + 1,
      lastWrongAt: Date.now(),
      resolved: false,
      addedToSrs: existing?.addedToSrs ?? false,
      lastUserAnswer: userAnswerText
    };
    await db.wrongQuestions.put(next);
    set((s) => ({
      wrongQuestions: { ...s.wrongQuestions, [q.id]: next }
    }));
  },

  resolveWrongQuestion: async (questionId, resolved = true) => {
    const existing = get().wrongQuestions[questionId];
    if (!existing) return;
    const next: WrongQuestionRecord = { ...existing, resolved };
    await db.wrongQuestions.put(next);
    set((s) => ({
      wrongQuestions: { ...s.wrongQuestions, [questionId]: next }
    }));
  },

  addWrongQuestionToSrs: async (q) => {
    const existingWrong = get().wrongQuestions[q.id];
    const answerDisplay = q.numericAnswer
      ? `${q.numericAnswer.displayAnswer}`
      : (q.options ?? [])
          .filter((o) => q.correctOptionIds?.includes(o.id))
          .map((o) => o.text)
          .join('；');

    await get().addCustomFlashcard({
      nodeId: q.nodeId,
      stageId: q.stageId,
      front: `[错题巩固] ${q.prompt}`,
      back: `正确答案：${answerDisplay}\n\n解析：${q.explanation}`,
      formulaLatex: q.explanationFormulaLatex,
      tags: ['错题转卡', ...q.tags.slice(0, 3)]
    });

    if (existingWrong) {
      const next: WrongQuestionRecord = { ...existingWrong, addedToSrs: true };
      await db.wrongQuestions.put(next);
      set((s) => ({
        wrongQuestions: { ...s.wrongQuestions, [q.id]: next }
      }));
    }
  },

  addCustomModule: async (mod) => {
    const now = Date.now();
    const created: CustomCurriculumModule = {
      ...mod,
      id: `cmod-${now}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: now,
      updatedAt: now
    };
    await db.customModules.put(created);
    set((s) => ({
      customModules: [created, ...s.customModules]
    }));
    return created;
  },

  deleteCustomModule: async (id) => {
    await db.customModules.delete(id);
    set((s) => ({
      customModules: s.customModules.filter((m) => m.id !== id)
    }));
  },

  logStudyMinutes: async (minutes, extra) => {
    const pCount = extra?.pomodoroCount ?? 0;
    const dailyLogs = await upsertTodayLog(get().dailyLogs, (log) => ({
      ...log,
      studyMinutes: log.studyMinutes + Math.max(0, minutes),
      pomodoroCount: log.pomodoroCount + pCount
    }));
    set((s) => ({
      dailyLogs,
      pomodoro:
        pCount > 0
          ? { ...s.pomodoro, completedToday: s.pomodoro.completedToday + pCount }
          : s.pomodoro
    }));
  },

  updateSettings: async (patch) => {
    const prev = get().settings;
    const next: UserSettings = {
      ...prev,
      ...patch,
      gist: {
        ...prev.gist,
        ...(patch.gist ?? {})
      }
    };
    applyThemeClass(next.theme);
    await saveSettings(next);
    set({ settings: next });
  },

  toggleTheme: async () => {
    const nextTheme = get().settings.theme === 'dark' ? 'light' : 'dark';
    await get().updateSettings({ theme: nextTheme });
  },

  setRightPanelTab: (tab) => set({ rightPanelTab: tab, rightPanelOpen: true }),
  setRightPanelOpen: (open) => set({ rightPanelOpen: open }),
  setLeftSidebarOpen: (open) => set({ leftSidebarOpen: open }),
  setSearchOpen: (open) => set({ searchOpen: open }),
  setActiveLabId: (labId) => set({ activeLabId: labId }),
  setActiveCalcTab: (tab) => set({ activeCalcTab: tab }),

  openLabWithPreset: (config) => {
    const isDesktop =
      typeof window !== 'undefined' && window.innerWidth >= 1024;
    const mergedPreset: Record<string, number | string> | undefined =
      config.calcTab
        ? { ...(config.preset ?? {}), calcTab: config.calcTab }
        : config.preset;

    set({
      activeLabId: config.labId,
      activeCalcTab: config.calcTab ?? get().activeCalcTab,
      labPreset: mergedPreset,
      rightPanelTab: config.labId === 'calc' ? 'calc' : 'lab',
      rightPanelOpen: true,
      activeTab: isDesktop ? get().activeTab : 'lab'
    });
  },

  pomodoroStartPause: () => {
    set((s) => ({
      pomodoro: { ...s.pomodoro, running: !s.pomodoro.running }
    }));
  },

  pomodoroReset: () => {
    const { settings, pomodoro } = get();
    const mins =
      pomodoro.mode === 'work'
        ? settings.pomodoroWorkMin
        : settings.pomodoroBreakMin;
    set({
      pomodoro: {
        ...pomodoro,
        running: false,
        secondsLeft: mins * 60
      }
    });
  },

  pomodoroSwitchMode: (mode) => {
    const { settings, pomodoro } = get();
    const mins =
      mode === 'work' ? settings.pomodoroWorkMin : settings.pomodoroBreakMin;
    set({
      pomodoro: {
        ...pomodoro,
        mode,
        running: false,
        secondsLeft: mins * 60
      }
    });
  },

  pomodoroTick: () => {
    const { pomodoro, settings } = get();
    if (!pomodoro.running) return;
    if (pomodoro.secondsLeft > 1) {
      set({
        pomodoro: { ...pomodoro, secondsLeft: pomodoro.secondsLeft - 1 }
      });
      return;
    }

    // Completed a session!
    if (pomodoro.mode === 'work') {
      void get().logStudyMinutes(settings.pomodoroWorkMin, {
        pomodoroCount: 1
      });
      set({
        pomodoro: {
          running: false,
          mode: 'break',
          secondsLeft: settings.pomodoroBreakMin * 60,
          completedToday: pomodoro.completedToday + 1
        }
      });
    } else {
      set({
        pomodoro: {
          ...pomodoro,
          running: false,
          mode: 'work',
          secondsLeft: settings.pomodoroWorkMin * 60
        }
      });
    }
  },

  exportBackupJson: async () => {
    const payload = await buildSyncSnapshot(get().settings);
    downloadSyncJson(payload);
  },

  applyImportedPayload: async (payload, mode) => {
    const currentSettings = get().settings;
    const finalPayload =
      mode === 'merge'
        ? mergeSyncPayloads(await buildSyncSnapshot(currentSettings), payload)
        : payload;

    const restoredSettings = await writeFullSyncSnapshot(
      finalPayload,
      currentSettings.gist
    );
    applyThemeClass(restoredSettings.theme);
    await get().hydrate();
  },

  syncWithGist: async (mode) => {
    const settings = get().settings;
    const { token, gistId } = settings.gist;
    if (!token.trim()) {
      throw new Error('请先填写 GitHub Personal Access Token (gist 权限)');
    }

    const localPayload = await buildSyncSnapshot(settings);

    if (mode === 'push') {
      const res = await pushToGist(token, gistId, localPayload);
      await get().updateSettings({
        gist: { ...settings.gist, gistId: res.gistId, lastSyncAt: Date.now() }
      });
      return { gistId: res.gistId, message: '已成功上传本地学习数据到 Gist' };
    }

    if (mode === 'pull') {
      const remote = await pullFromGist(token, gistId);
      if (!remote) {
        return { gistId, message: '远端 Gist 中暂无同步文件，未改动本地数据' };
      }
      await get().applyImportedPayload(remote, 'merge');
      await get().updateSettings({
        gist: { ...get().settings.gist, lastSyncAt: Date.now() }
      });
      return { gistId, message: '已从 Gist 拉取并与本地进度智能合并' };
    }

    const res = await bidirectionalGistSync(token, gistId, localPayload);
    await get().applyImportedPayload(res.merged, 'overwrite');
    await get().updateSettings({
      gist: { ...get().settings.gist, gistId: res.gistId, lastSyncAt: Date.now() }
    });
    return { gistId: res.gistId, message: '双向智能同步完成，云端与本地已一致' };
  }
}));
