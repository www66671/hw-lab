import type {
  CustomCurriculumModule,
  CustomFlashcard,
  DailyStudyLog,
  FlashcardState,
  NodeNote,
  NodeProgress,
  QuizAttempt,
  SyncPayload,
  WrongQuestionRecord
} from '../types';

const GIST_FILENAME = 'hw-lab-sync.json';

export function downloadSyncJson(payload: SyncPayload): void {
  const json = JSON.stringify(payload, null, 2);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const dateTag = new Date().toISOString().slice(0, 10);
  const a = document.createElement('a');
  a.href = url;
  a.download = `hw-lab-backup-${dateTag}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function parseAndValidateSyncJson(raw: string): SyncPayload {
  const parsed = JSON.parse(raw) as Partial<SyncPayload>;
  if (!parsed || typeof parsed !== 'object' || parsed.schemaVersion !== 1) {
    throw new Error('无效的备份文件格式（schemaVersion 不匹配）');
  }
  if (!Array.isArray(parsed.nodeProgress) || !Array.isArray(parsed.flashcardStates)) {
    throw new Error('备份文件缺少核心进度数据');
  }
  return {
    schemaVersion: 1,
    exportedAt: typeof parsed.exportedAt === 'number' ? parsed.exportedAt : Date.now(),
    deviceId: typeof parsed.deviceId === 'string' ? parsed.deviceId : 'imported',
    nodeProgress: parsed.nodeProgress ?? [],
    flashcardStates: parsed.flashcardStates ?? [],
    customFlashcards: Array.isArray(parsed.customFlashcards) ? parsed.customFlashcards : [],
    notes: Array.isArray(parsed.notes) ? parsed.notes : [],
    wrongQuestions: Array.isArray(parsed.wrongQuestions) ? parsed.wrongQuestions : [],
    quizAttempts: Array.isArray(parsed.quizAttempts) ? parsed.quizAttempts : [],
    dailyLogs: Array.isArray(parsed.dailyLogs) ? parsed.dailyLogs : [],
    customModules: Array.isArray(parsed.customModules) ? parsed.customModules : [],
    settings: parsed.settings ?? {
      theme: 'dark',
      unlockMode: 'free',
      dailyGoalMinutes: 30,
      paceMode: 'standard',
      pomodoroWorkMin: 25,
      pomodoroBreakMin: 5
    }
  };
}

function mergeByKeyLatest<T>(
  localItems: T[],
  remoteItems: T[],
  getKey: (item: T) => string,
  getTs: (item: T) => number
): T[] {
  const map = new Map<string, T>();
  for (const item of localItems) {
    map.set(getKey(item), item);
  }
  for (const item of remoteItems) {
    const k = getKey(item);
    const existing = map.get(k);
    if (!existing || getTs(item) >= getTs(existing)) {
      map.set(k, item);
    }
  }
  return Array.from(map.values());
}

export function mergeSyncPayloads(local: SyncPayload, remote: SyncPayload): SyncPayload {
  const nodeProgress = mergeByKeyLatest<NodeProgress>(
    local.nodeProgress,
    remote.nodeProgress,
    (x) => x.nodeId,
    (x) => x.lastVisitedAt || x.completedAt || 0
  );

  const flashcardStates = mergeByKeyLatest<FlashcardState>(
    local.flashcardStates,
    remote.flashcardStates,
    (x) => x.cardId,
    (x) => x.lastReviewedAt || 0
  );

  const customFlashcards = mergeByKeyLatest<CustomFlashcard>(
    local.customFlashcards,
    remote.customFlashcards,
    (x) => x.id,
    (x) => x.updatedAt || x.createdAt || 0
  );

  const notes = mergeByKeyLatest<NodeNote>(
    local.notes,
    remote.notes,
    (x) => x.nodeId,
    (x) => x.updatedAt || 0
  );

  const wrongQuestions = mergeByKeyLatest<WrongQuestionRecord>(
    local.wrongQuestions,
    remote.wrongQuestions,
    (x) => x.questionId,
    (x) => x.lastWrongAt || 0
  );

  const quizAttempts = mergeByKeyLatest<QuizAttempt>(
    local.quizAttempts,
    remote.quizAttempts,
    (x) => x.id,
    (x) => x.completedAt || 0
  ).sort((a, b) => b.completedAt - a.completedAt);

  const dailyMap = new Map<string, DailyStudyLog>();
  for (const d of [...local.dailyLogs, ...remote.dailyLogs]) {
    const prev = dailyMap.get(d.date);
    if (!prev) {
      dailyMap.set(d.date, { ...d });
    } else {
      dailyMap.set(d.date, {
        date: d.date,
        studyMinutes: Math.max(prev.studyMinutes, d.studyMinutes),
        cardsReviewed: Math.max(prev.cardsReviewed, d.cardsReviewed),
        nodesCompleted: Math.max(prev.nodesCompleted, d.nodesCompleted),
        quizzesTaken: Math.max(prev.quizzesTaken, d.quizzesTaken),
        pomodoroCount: Math.max(prev.pomodoroCount, d.pomodoroCount)
      });
    }
  }

  const customModules = mergeByKeyLatest<CustomCurriculumModule>(
    local.customModules,
    remote.customModules,
    (x) => x.id,
    (x) => x.updatedAt || x.createdAt || 0
  );

  const useRemoteSettings = remote.exportedAt > local.exportedAt;

  return {
    schemaVersion: 1,
    exportedAt: Date.now(),
    deviceId: local.deviceId,
    nodeProgress,
    flashcardStates,
    customFlashcards,
    notes,
    wrongQuestions,
    quizAttempts,
    dailyLogs: Array.from(dailyMap.values()).sort((a, b) => a.date.localeCompare(b.date)),
    customModules,
    settings: useRemoteSettings ? remote.settings : local.settings
  };
}

interface GistApiResponse {
  id: string;
  files?: Record<string, { content?: string; raw_url?: string; truncated?: boolean }>;
}

async function gistRequest(
  url: string,
  token: string,
  options: RequestInit = {}
): Promise<GistApiResponse> {
  const res = await fetch(url, {
    ...options,
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token.trim()}`,
      'Content-Type': 'application/json',
      ...(options.headers ?? {})
    }
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    if (res.status === 401) {
      throw new Error('GitHub Token 无效或缺少 gist 权限');
    }
    if (res.status === 404) {
      throw new Error('未找到对应的 Gist ID，请核对 ID 或留空以自动创建');
    }
    throw new Error(`GitHub API 错误 (${res.status}): ${errText.slice(0, 140)}`);
  }

  return (await res.json()) as GistApiResponse;
}

export async function pushToGist(
  token: string,
  gistId: string,
  payload: SyncPayload
): Promise<{ gistId: string }> {
  const body = JSON.stringify({
    description: 'HW-Lab 硬核硬件学习终端同步数据',
    public: false,
    files: {
      [GIST_FILENAME]: {
        content: JSON.stringify(payload, null, 2)
      }
    }
  });

  if (!gistId.trim()) {
    const created = await gistRequest('https://api.github.com/gists', token, {
      method: 'POST',
      body
    });
    return { gistId: created.id };
  }

  const updated = await gistRequest(
    `https://api.github.com/gists/${gistId.trim()}`,
    token,
    {
      method: 'PATCH',
      body
    }
  );
  return { gistId: updated.id };
}

export async function pullFromGist(
  token: string,
  gistId: string
): Promise<SyncPayload | null> {
  if (!gistId.trim()) {
    throw new Error('请先填写需要拉取的 Gist ID');
  }
  const gist = await gistRequest(
    `https://api.github.com/gists/${gistId.trim()}`,
    token,
    { method: 'GET' }
  );
  const file = gist.files?.[GIST_FILENAME];
  if (!file) return null;

  let content = file.content ?? '';
  if (file.truncated && file.raw_url) {
    const rawRes = await fetch(file.raw_url);
    content = await rawRes.text();
  }
  if (!content.trim()) return null;
  return parseAndValidateSyncJson(content);
}

export async function bidirectionalGistSync(
  token: string,
  gistId: string,
  localPayload: SyncPayload
): Promise<{ gistId: string; merged: SyncPayload }> {
  if (!gistId.trim()) {
    const { gistId: newId } = await pushToGist(token, '', localPayload);
    return { gistId: newId, merged: localPayload };
  }

  const remote = await pullFromGist(token, gistId);
  const merged = remote ? mergeSyncPayloads(localPayload, remote) : localPayload;
  const { gistId: savedId } = await pushToGist(token, gistId, merged);
  return { gistId: savedId, merged };
}
