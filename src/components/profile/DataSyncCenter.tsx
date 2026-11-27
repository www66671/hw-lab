import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Cloud,
  CloudDownload,
  CloudUpload,
  Download,
  Eye,
  EyeOff,
  FileJson,
  RefreshCw,
  ShieldCheck,
  Upload
} from 'lucide-react';
import { parseAndValidateSyncJson } from '../../services/gistSync';
import { useAppStore } from '../../store/useAppStore';
import type { SyncPayload } from '../../types';

interface BannerState {
  type: 'success' | 'error';
  text: string;
}

function formatTimestamp(ts?: number): string {
  if (!ts) return '尚未同步';
  const d = new Date(ts);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  const ss = String(d.getSeconds()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd} ${hh}:${min}:${ss}`;
}

export const DataSyncCenter: React.FC = () => {
  const settings = useAppStore((s) => s.settings);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const exportBackupJson = useAppStore((s) => s.exportBackupJson);
  const applyImportedPayload = useAppStore((s) => s.applyImportedPayload);
  const syncWithGist = useAppStore((s) => s.syncWithGist);

  // Local JSON Import State
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [pendingImport, setPendingImport] = useState<{
    fileName: string;
    payload: SyncPayload;
  } | null>(null);
  const [importMode, setImportMode] = useState<'merge' | 'overwrite'>('merge');
  const [jsonBusy, setJsonBusy] = useState(false);
  const [jsonBanner, setJsonBanner] = useState<BannerState | null>(null);

  // GitHub Gist State
  const [tokenInput, setTokenInput] = useState(settings.gist.token);
  const [gistIdInput, setGistIdInput] = useState(settings.gist.gistId);
  const [showToken, setShowToken] = useState(false);
  const [gistBusy, setGistBusy] = useState<false | 'bidirectional' | 'push' | 'pull'>(false);
  const [gistBanner, setGistBanner] = useState<BannerState | null>(null);

  useEffect(() => {
    setTokenInput(settings.gist.token);
    setGistIdInput(settings.gist.gistId);
  }, [settings.gist.token, settings.gist.gistId]);

  const handleExportJson = async () => {
    setJsonBusy(true);
    setJsonBanner(null);
    try {
      await exportBackupJson();
      setJsonBanner({ type: 'success', text: '已生成并下载完整 JSON 学习备份文件。' });
    } catch (err) {
      setJsonBanner({
        type: 'error',
        text: err instanceof Error ? err.message : '导出备份失败'
      });
    } finally {
      setJsonBusy(false);
    }
  };

  const handleSelectFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setJsonBanner(null);
    try {
      const text = await file.text();
      const payload = parseAndValidateSyncJson(text);
      setPendingImport({ fileName: file.name, payload });
    } catch (err) {
      setPendingImport(null);
      setJsonBanner({
        type: 'error',
        text: err instanceof Error ? err.message : 'JSON 解析或格式校验失败'
      });
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleConfirmImport = async () => {
    if (!pendingImport) return;
    setJsonBusy(true);
    setJsonBanner(null);
    try {
      await applyImportedPayload(pendingImport.payload, importMode);
      setJsonBanner({
        type: 'success',
        text:
          importMode === 'merge'
            ? `已将「${pendingImport.fileName}」与当前本地数据智能合并恢复。`
            : `已使用「${pendingImport.fileName}」完成全量覆盖恢复。`
      });
      setPendingImport(null);
    } catch (err) {
      setJsonBanner({
        type: 'error',
        text: err instanceof Error ? err.message : '导入数据写入 IndexedDB 失败'
      });
    } finally {
      setJsonBusy(false);
    }
  };

  const persistGistInputs = async () => {
    if (
      tokenInput !== settings.gist.token ||
      gistIdInput !== settings.gist.gistId
    ) {
      await updateSettings({
        gist: {
          ...settings.gist,
          token: tokenInput.trim(),
          gistId: gistIdInput.trim()
        }
      });
    }
  };

  const handleGistSync = async (mode: 'bidirectional' | 'push' | 'pull') => {
    setGistBusy(mode);
    setGistBanner(null);
    try {
      await persistGistInputs();
      const result = await syncWithGist(mode);
      setGistIdInput(result.gistId);
      setGistBanner({
        type: 'success',
        text: `${result.message}${result.gistId ? `（Gist ID: ${result.gistId}）` : ''}`
      });
    } catch (err) {
      setGistBanner({
        type: 'error',
        text: err instanceof Error ? err.message : 'GitHub Gist 同步失败'
      });
    } finally {
      setGistBusy(false);
    }
  };

  return (
    <section className="rounded-xl bg-surface border border-line p-4 sm:p-5 space-y-5">
      <div>
        <h3 className="text-sm font-semibold text-ink flex items-center gap-2">
          <Cloud className="w-4 h-4 text-cyan" />
          <span>数据同步与备份中心</span>
        </h3>
        <p className="text-xs text-muted mt-0.5">
          所有学习记录默认保存在本地 IndexedDB，支持离线 JSON 迁移与 GitHub 私有 Gist 跨端同步
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* 1. Local JSON Backup & Restore */}
        <div className="rounded-xl bg-panel/60 border border-line p-4 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <FileJson className="w-4 h-4 text-amber" />
              <h4 className="text-xs sm:text-sm font-semibold text-ink">
                本地 JSON 备份与恢复
              </h4>
            </div>
            <span className="text-[11px] font-mono text-muted">schema v1</span>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={jsonBusy}
              onClick={() => void handleExportJson()}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber text-canvas text-xs font-semibold hover:opacity-90 disabled:opacity-50 transition-opacity"
            >
              <Download className="w-3.5 h-3.5" />
              <span>一键导出完整 JSON 备份</span>
            </button>

            <label className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-surface border border-line text-xs font-medium text-ink hover:border-amber/60 cursor-pointer transition-colors">
              <Upload className="w-3.5 h-3.5 text-cyan" />
              <span>导入 .json 备份文件</span>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={(e) => void handleSelectFile(e)}
                className="sr-only"
              />
            </label>
          </div>

          {pendingImport && (
            <div className="rounded-lg bg-surface border border-cyan/50 p-3 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-1 text-xs">
                <span className="font-semibold text-ink truncate max-w-[220px]">
                  待导入：{pendingImport.fileName}
                </span>
                <span className="font-mono text-[11px] text-muted">
                  导出于 {formatTimestamp(pendingImport.payload.exportedAt)}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                <div className="rounded-md bg-panel p-2 border border-line/70">
                  <div className="font-mono text-sm font-bold text-ink">
                    {pendingImport.payload.nodeProgress.length}
                  </div>
                  <div className="text-[11px] text-muted">节点进度</div>
                </div>
                <div className="rounded-md bg-panel p-2 border border-line/70">
                  <div className="font-mono text-sm font-bold text-green">
                    {pendingImport.payload.flashcardStates.length}
                    {pendingImport.payload.customFlashcards.length > 0 &&
                      `+${pendingImport.payload.customFlashcards.length}`}
                  </div>
                  <div className="text-[11px] text-muted">闪卡状态</div>
                </div>
                <div className="rounded-md bg-panel p-2 border border-line/70">
                  <div className="font-mono text-sm font-bold text-amber">
                    {pendingImport.payload.notes.length}
                  </div>
                  <div className="text-[11px] text-muted">工程笔记</div>
                </div>
                <div className="rounded-md bg-panel p-2 border border-line/70">
                  <div className="font-mono text-sm font-bold text-cyan">
                    {pendingImport.payload.dailyLogs.length}
                  </div>
                  <div className="text-[11px] text-muted">学习日志</div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setImportMode('merge')}
                  className={`px-3 py-2 rounded-lg border text-xs text-left transition-colors ${
                    importMode === 'merge'
                      ? 'bg-green/15 border-green text-ink font-medium'
                      : 'bg-panel border-line text-muted hover:text-ink'
                  }`}
                >
                  智能合并 (保留双方最新)
                </button>
                <button
                  type="button"
                  onClick={() => setImportMode('overwrite')}
                  className={`px-3 py-2 rounded-lg border text-xs text-left transition-colors ${
                    importMode === 'overwrite'
                      ? 'bg-red/15 border-red text-ink font-medium'
                      : 'bg-panel border-line text-muted hover:text-ink'
                  }`}
                >
                  完全覆盖恢复
                </button>
              </div>

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  disabled={jsonBusy}
                  onClick={() => setPendingImport(null)}
                  className="px-3 py-1.5 rounded-lg border border-line bg-panel text-xs text-muted hover:text-ink"
                >
                  取消
                </button>
                <button
                  type="button"
                  disabled={jsonBusy}
                  onClick={() => void handleConfirmImport()}
                  className="px-3.5 py-1.5 rounded-lg bg-green text-canvas text-xs font-semibold hover:opacity-90 disabled:opacity-50"
                >
                  确认导入并应用
                </button>
              </div>
            </div>
          )}

          {jsonBanner && (
            <div
              className={`rounded-lg border p-2.5 text-xs flex items-start gap-2 ${
                jsonBanner.type === 'success'
                  ? 'bg-green/10 border-green/40 text-green'
                  : 'bg-red/10 border-red/40 text-red'
              }`}
            >
              {jsonBanner.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              )}
              <span className="leading-relaxed">{jsonBanner.text}</span>
            </div>
          )}
        </div>

        {/* 2. GitHub Gist Bidirectional Cloud Sync */}
        <div className="rounded-xl bg-panel/60 border border-line p-4 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Cloud className="w-4 h-4 text-cyan" />
              <h4 className="text-xs sm:text-sm font-semibold text-ink">
                GitHub Gist 双向云同步
              </h4>
            </div>
            <span className="text-[11px] font-mono text-muted">
              上次同步：{formatTimestamp(settings.gist.lastSyncAt)}
            </span>
          </div>

          <div className="space-y-2.5">
            <label className="block space-y-1">
              <span className="text-xs text-muted">
                GitHub Personal Access Token（需具备 gist 读写权限）
              </span>
              <div className="relative">
                <input
                  type={showToken ? 'text' : 'password'}
                  value={tokenInput}
                  onChange={(e) => setTokenInput(e.target.value)}
                  onBlur={() => void persistGistInputs()}
                  placeholder="ghp_... 或 github_pat_..."
                  autoComplete="off"
                  className="w-full pl-3 pr-9 py-2 rounded-lg bg-surface border border-line text-xs font-mono text-ink placeholder:text-muted/60 focus:outline-none focus:border-cyan"
                />
                <button
                  type="button"
                  onClick={() => setShowToken((v) => !v)}
                  aria-label={showToken ? '隐藏 Token' : '显示 Token'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted hover:text-ink"
                >
                  {showToken ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </label>

            <label className="block space-y-1">
              <span className="text-xs text-muted">Gist ID</span>
              <input
                type="text"
                value={gistIdInput}
                onChange={(e) => setGistIdInput(e.target.value)}
                onBlur={() => void persistGistInputs()}
                placeholder="首次同步留空将自动创建私有 Gist"
                autoComplete="off"
                className="w-full px-3 py-2 rounded-lg bg-surface border border-line text-xs font-mono text-ink placeholder:text-muted/60 focus:outline-none focus:border-cyan"
              />
            </label>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={gistBusy !== false}
              onClick={() => void handleGistSync('bidirectional')}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-cyan text-canvas text-xs font-semibold hover:opacity-90 disabled:opacity-50 transition-opacity"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${gistBusy === 'bidirectional' ? 'animate-spin' : ''}`}
              />
              <span>双向智能同步</span>
            </button>

            <button
              type="button"
              disabled={gistBusy !== false}
              onClick={() => void handleGistSync('push')}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-surface border border-line text-xs font-medium text-ink hover:border-cyan/60 disabled:opacity-50 transition-colors"
            >
              <CloudUpload className="w-3.5 h-3.5 text-amber" />
              <span>仅上传到云端</span>
            </button>

            <button
              type="button"
              disabled={gistBusy !== false}
              onClick={() => void handleGistSync('pull')}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-surface border border-line text-xs font-medium text-ink hover:border-cyan/60 disabled:opacity-50 transition-colors"
            >
              <CloudDownload className="w-3.5 h-3.5 text-green" />
              <span>仅从云端拉取</span>
            </button>
          </div>

          {gistBanner && (
            <div
              className={`rounded-lg border p-2.5 text-xs flex items-start gap-2 ${
                gistBanner.type === 'success'
                  ? 'bg-green/10 border-green/40 text-green'
                  : 'bg-red/10 border-red/40 text-red'
              }`}
            >
              {gistBanner.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              )}
              <span className="leading-relaxed break-all">{gistBanner.text}</span>
            </div>
          )}

          <div className="flex items-start gap-2 text-[11px] text-muted pt-1">
            <ShieldCheck className="w-4 h-4 text-green shrink-0 mt-0.5" />
            <span>
              隐私安全说明：您的 GitHub Token 仅保存在本地浏览器 IndexedDB 中，不会上传至任何第三方中转服务器，同步请求仅在浏览器端直连 GitHub 官方 API。
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
