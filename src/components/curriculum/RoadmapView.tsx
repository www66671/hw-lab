import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Clock,
  Download,
  Eye,
  FilePlus2,
  Lock,
  Sparkles,
  Star,
  Trash2,
  Unlock,
  Upload,
  X
} from 'lucide-react';
import {
  ALL_NODES,
  ALL_STAGES,
  isNodeUnlocked,
  NODE_MAP,
  STAGE_META_MAP
} from '../../data/curriculum';
import { useAppStore } from '../../store/useAppStore';
import type { CustomCurriculumModule, NodeId, StageId } from '../../types';
import { MarkdownView } from '../common/MarkdownView';

export const RoadmapView: React.FC = () => {
  const nodeProgress = useAppStore((s) => s.nodeProgress);
  const settings = useAppStore((s) => s.settings);
  const customModules = useAppStore((s) => s.customModules);
  const selectNode = useAppStore((s) => s.selectNode);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const addCustomModule = useAppStore((s) => s.addCustomModule);
  const deleteCustomModule = useAppStore((s) => s.deleteCustomModule);

  const [lockNotice, setLockNotice] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [viewingModule, setViewingModule] =
    useState<CustomCurriculumModule | null>(null);

  // Custom module form state
  const [modTitle, setModTitle] = useState('');
  const [modSubtitle, setModSubtitle] = useState('');
  const [modStageId, setModStageId] = useState<StageId>('stage-1');
  const [modTags, setModTags] = useState('实战扩展, 工程笔记');
  const [modContent, setModContent] = useState(
    `# 自定义硬件扩展模块\n\n## 核心设计要点\n- 要点 1：明确工况边界与器件降额准则\n- 要点 2：附上公式推导与测试方法\n\n$$\nf_c = \\frac{1}{2\\pi RC}\n$$\n`
  );
  const [modPreview, setModPreview] = useState(false);

  const stats = useMemo(() => {
    let mastered = 0;
    let inProgress = 0;
    for (const node of ALL_NODES) {
      const st = nodeProgress[node.id]?.status;
      if (st === 'mastered') mastered += 1;
      else if (st === 'in_progress') inProgress += 1;
    }
    const pct = Math.round((mastered / ALL_NODES.length) * 100);
    return { mastered, inProgress, total: ALL_NODES.length, pct };
  }, [nodeProgress]);

  const handleNodeClick = (nodeId: NodeId) => {
    const unlocked = isNodeUnlocked(nodeId, nodeProgress, settings.unlockMode);
    if (!unlocked) {
      const node = NODE_MAP[nodeId];
      const missing = node.prerequisites
        .filter((pid) => nodeProgress[pid]?.status !== 'mastered')
        .map((pid) => NODE_MAP[pid]?.title ?? pid);
      setLockNotice(
        `当前处于「闯关解锁」模式，需先掌握前置节点：${missing.join('、')}`
      );
      return;
    }
    setLockNotice(null);
    selectNode(nodeId);
  };

  const handleMdFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setModContent(text);
    if (!modTitle.trim()) {
      const firstHeading = text.match(/^#\s+(.+)$/m)?.[1]?.trim();
      setModTitle(firstHeading || file.name.replace(/\.(md|markdown|txt)$/i, ''));
    }
    e.target.value = '';
  };

  const handleSaveCustomModule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!modTitle.trim() || !modContent.trim()) return;
    await addCustomModule({
      stageId: modStageId,
      title: modTitle.trim(),
      subtitle: modSubtitle.trim() || '个人导入 Markdown 扩展课程',
      markdownContent: modContent,
      tags: modTags
        .split(/[,，]/)
        .map((t) => t.trim())
        .filter(Boolean)
    });
    setModTitle('');
    setModSubtitle('');
    setModPreview(false);
    setCreateOpen(false);
  };

  const exportModuleMd = (mod: CustomCurriculumModule) => {
    const blob = new Blob([mod.markdownContent], {
      type: 'text/markdown;charset=utf-8'
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${mod.title.replace(/[\\/:*?"<>|]/g, '_')}.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-3 sm:p-5 max-w-6xl mx-auto space-y-6">
      {/* Top Mastery & Controls Bar */}
      <section className="rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-amber/15 border border-amber/40 text-amber text-xs font-mono font-semibold">
                L1 → L5 SKILL TREE
              </span>
              <h1 className="text-lg sm:text-xl font-bold text-ink">
                硬件工程师全栈知识路线
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-muted">
              覆盖阻容感基础、模拟信号链、开关电源、数字接口到高速 PCB 与 EMC 实测排障，共 25 个核心节点。
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Unlock Mode Toggle */}
            <div className="inline-flex rounded-xl border border-line bg-panel p-1">
              <button
                type="button"
                onClick={() => void updateSettings({ unlockMode: 'free' })}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  settings.unlockMode === 'free'
                    ? 'bg-surface text-cyan shadow-sm border border-cyan/40'
                    : 'text-muted hover:text-ink'
                }`}
              >
                <Unlock className="w-3.5 h-3.5" />
                自由查阅
              </button>
              <button
                type="button"
                onClick={() => void updateSettings({ unlockMode: 'gated' })}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  settings.unlockMode === 'gated'
                    ? 'bg-surface text-amber shadow-sm border border-amber/40'
                    : 'text-muted hover:text-ink'
                }`}
              >
                <Lock className="w-3.5 h-3.5" />
                闯关解锁
              </button>
            </div>

            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-amber/50 bg-amber/15 text-amber hover:bg-amber/25 text-xs font-semibold transition-colors"
            >
              <FilePlus2 className="w-4 h-4" />
              + 导入/新建扩展课程 (.md)
            </button>
          </div>
        </div>

        {/* Overall Progress Bar */}
        <div className="space-y-2 pt-1">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-3">
              <span className="font-semibold text-ink">
                总掌握进度：
                <span className="font-mono text-green ml-1">
                  {stats.mastered} / {stats.total}
                </span>
              </span>
              <span className="text-muted">
                学习中 <span className="font-mono text-amber">{stats.inProgress}</span> 个
              </span>
            </div>
            <span className="font-mono font-bold text-amber">{stats.pct}%</span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-panel border border-line overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber via-cyan to-green transition-all duration-300"
              style={{ width: `${stats.pct}%` }}
            />
          </div>
        </div>

        {lockNotice && (
          <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border border-amber/50 bg-amber/10 text-xs text-amber">
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 shrink-0" />
              <span>{lockNotice}</span>
            </div>
            <button
              type="button"
              onClick={() => setLockNotice(null)}
              className="p-1 hover:bg-amber/20 rounded"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </section>

      {/* Stages L1 -> L5 */}
      <div className="space-y-6">
        {ALL_STAGES.map((stage) => {
          const stageNodes = stage.nodeIds.map((id) => NODE_MAP[id]);
          const stageMastered = stageNodes.filter(
            (n) => nodeProgress[n.id]?.status === 'mastered'
          ).length;

          return (
            <section
              key={stage.id}
              className="rounded-2xl border border-line bg-surface overflow-hidden"
            >
              {/* Stage Header */}
              <div className="px-4 sm:px-5 py-3.5 border-b border-line bg-panel/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-start sm:items-center gap-3">
                  <span
                    className="px-2.5 py-1 rounded-lg border text-xs font-mono font-bold shrink-0"
                    style={{
                      borderColor: stage.color,
                      color: stage.color,
                      backgroundColor: `${stage.color}18`
                    }}
                  >
                    {stage.code}
                  </span>
                  <div>
                    <h2 className="text-sm sm:text-base font-bold text-ink">
                      {stage.title}
                      <span className="ml-2 text-xs font-normal text-muted">
                        {stage.subtitle}
                      </span>
                    </h2>
                    <p className="text-xs text-muted mt-0.5">
                      {stage.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs font-mono text-muted">完成度</span>
                  <span
                    className="px-2.5 py-0.5 rounded-full border text-xs font-mono font-semibold"
                    style={{
                      borderColor: stage.color,
                      color: stage.color,
                      backgroundColor: `${stage.color}14`
                    }}
                  >
                    {stageMastered} / {stageNodes.length}
                  </span>
                </div>
              </div>

              {/* 5 Node Cards */}
              <div className="p-3 sm:p-4 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-3">
                {stageNodes.map((node) => {
                  const status =
                    nodeProgress[node.id]?.status ?? 'not_started';
                  const unlocked = isNodeUnlocked(
                    node.id,
                    nodeProgress,
                    settings.unlockMode
                  );

                  const statusBadge =
                    status === 'mastered'
                      ? {
                          label: '已掌握',
                          cls: 'border-green/40 bg-green/15 text-green'
                        }
                      : status === 'in_progress'
                        ? {
                            label: '学习中',
                            cls: 'border-amber/40 bg-amber/15 text-amber'
                          }
                        : {
                            label: '未开始',
                            cls: 'border-line bg-panel text-muted'
                          };

                  return (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => handleNodeClick(node.id)}
                      className={`group text-left rounded-xl border p-3.5 flex flex-col justify-between gap-3 transition-all ${
                        !unlocked
                          ? 'border-line/70 bg-panel/40 opacity-70 cursor-not-allowed'
                          : status === 'mastered'
                            ? 'border-green/40 bg-surface hover:border-green hover:shadow-md'
                            : 'border-line bg-surface hover:border-amber/70 hover:shadow-md'
                      }`}
                    >
                      <div className="space-y-2">
                        {/* Order & Status */}
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className="font-mono text-[11px] font-bold px-1.5 py-0.5 rounded bg-panel border border-line"
                            style={{ color: stage.color }}
                          >
                            {stage.code}.{node.order}
                          </span>
                          {!unlocked ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-line bg-panel text-[10px] font-medium text-muted">
                              <Lock className="w-2.5 h-2.5" />
                              未解锁
                            </span>
                          ) : (
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10px] font-medium ${statusBadge.cls}`}
                            >
                              {status === 'mastered' && (
                                <CheckCircle2 className="w-2.5 h-2.5" />
                              )}
                              {statusBadge.label}
                            </span>
                          )}
                        </div>

                        {/* Title & Subtitle */}
                        <div>
                          <h3 className="text-sm font-bold text-ink group-hover:text-amber transition-colors line-clamp-2">
                            {node.title}
                          </h3>
                          <p className="text-xs text-muted mt-1 line-clamp-2 leading-relaxed">
                            {node.subtitle}
                          </p>
                        </div>
                      </div>

                      {/* Footer Meta & Prerequisites */}
                      <div className="space-y-2 pt-2 border-t border-line/60">
                        <div className="flex items-center justify-between text-[11px] text-muted">
                          <span
                            className="inline-flex items-center gap-0.5"
                            title={`难度 ${node.difficulty}/5`}
                          >
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                className={`w-3 h-3 ${
                                  star <= node.difficulty
                                    ? 'fill-amber text-amber'
                                    : 'text-line'
                                }`}
                              />
                            ))}
                          </span>
                          <span className="inline-flex items-center gap-1 font-mono">
                            <Clock className="w-3 h-3" />
                            {node.estimatedMinutes}m
                          </span>
                        </div>

                        {node.prerequisites.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {node.prerequisites.map((preId) => {
                              const preNode = NODE_MAP[preId];
                              const preDone =
                                nodeProgress[preId]?.status === 'mastered';
                              return (
                                <span
                                  key={preId}
                                  className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] border truncate max-w-full ${
                                    preDone
                                      ? 'border-green/30 bg-green/10 text-green'
                                      : 'border-line bg-panel text-muted'
                                  }`}
                                >
                                  前置: {preNode?.title ?? preId}
                                </span>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      {/* Custom Markdown Modules Section */}
      <section className="rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-cyan" />
            <h2 className="text-base font-bold text-ink">
              扩展课程模块（自定义 Markdown）
            </h2>
            <span className="px-2 py-0.5 rounded-full bg-panel border border-line text-xs font-mono text-muted">
              {customModules.length}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-line bg-panel text-xs font-medium text-ink hover:border-amber/60 hover:text-amber transition-colors"
          >
            <FilePlus2 className="w-3.5 h-3.5" />
            新建 / 导入
          </button>
        </div>

        {customModules.length === 0 ? (
          <div className="rounded-xl border border-dashed border-line bg-panel/40 p-6 text-center space-y-2">
            <p className="text-sm text-muted">
              还没有自定义扩展课程模块。你可以导入公司内部设计规范、芯片手册笔记或专项复盘 `.md` 文件。
            </p>
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber/15 border border-amber/40 text-xs font-medium text-amber hover:bg-amber/25 transition-colors"
            >
              <Upload className="w-3.5 h-3.5" />
              立即导入第一个 .md 模块
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {customModules.map((mod) => {
              const stage = STAGE_META_MAP[mod.stageId];
              return (
                <div
                  key={mod.id}
                  className="rounded-xl border border-line bg-panel/40 p-4 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold border"
                        style={{
                          borderColor: stage.color,
                          color: stage.color,
                          backgroundColor: `${stage.color}18`
                        }}
                      >
                        {stage.code} · {stage.title}
                      </span>
                      <span className="text-[11px] font-mono text-muted">
                        {new Date(mod.updatedAt).toLocaleDateString()}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-ink">{mod.title}</h3>
                    <p className="text-xs text-muted line-clamp-2">
                      {mod.subtitle}
                    </p>
                    {mod.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {mod.tags.map((tag) => (
                          <span
                            key={tag}
                            className="px-1.5 py-0.5 rounded bg-surface border border-line text-[10px] text-muted"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-line">
                    <button
                      type="button"
                      onClick={() => setViewingModule(mod)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-surface border border-line text-xs font-medium text-cyan hover:border-cyan transition-colors"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      阅读内容
                    </button>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => exportModuleMd(mod)}
                        title="导出 .md"
                        className="p-1.5 rounded-lg border border-line bg-surface text-muted hover:text-ink transition-colors"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void deleteCustomModule(mod.id)}
                        title="删除模块"
                        className="p-1.5 rounded-lg border border-line bg-surface text-muted hover:text-red hover:border-red/50 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Create / Import Custom Module Modal */}
      {createOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-3"
          onClick={() => setCreateOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="新建或导入自定义 Markdown 课程模块"
        >
          <div
            className="w-full max-w-2xl rounded-2xl border border-line bg-surface shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 border-b border-line bg-panel/70 flex items-center justify-between">
              <h3 className="text-sm sm:text-base font-bold text-ink">
                新建 / 导入自定义 Markdown 课程模块
              </h3>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="p-1 rounded-lg text-muted hover:text-ink"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => void handleSaveCustomModule(e)}
              className="flex-1 overflow-y-auto p-4 space-y-3.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl border border-dashed border-cyan/50 bg-cyan/5">
                <span className="text-xs text-ink">
                  支持直接上传本地 <code className="font-mono text-cyan">.md</code> 文件自动填充，或下方直接编写。
                </span>
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface border border-line text-xs font-medium text-cyan cursor-pointer hover:border-cyan transition-colors">
                  <Upload className="w-3.5 h-3.5" />
                  选择 .md 文件
                  <input
                    type="file"
                    accept=".md,.markdown,.txt"
                    onChange={(e) => void handleMdFileUpload(e)}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="space-y-1">
                  <span className="text-xs font-medium text-muted">
                    模块标题 *
                  </span>
                  <input
                    type="text"
                    required
                    value={modTitle}
                    onChange={(e) => setModTitle(e.target.value)}
                    placeholder="例如：BMS 采样前端均衡与浪涌防护"
                    className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:border-amber"
                  />
                </label>

                <label className="space-y-1">
                  <span className="text-xs font-medium text-muted">
                    归属知识阶段
                  </span>
                  <select
                    value={modStageId}
                    onChange={(e) => setModStageId(e.target.value as StageId)}
                    className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:border-amber"
                  >
                    {ALL_STAGES.map((st) => (
                      <option key={st.id} value={st.id}>
                        {st.code} · {st.title}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="space-y-1">
                  <span className="text-xs font-medium text-muted">副标题</span>
                  <input
                    type="text"
                    value={modSubtitle}
                    onChange={(e) => setModSubtitle(e.target.value)}
                    placeholder="一句话概括该课程模块核心内容"
                    className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:border-amber"
                  />
                </label>

                <label className="space-y-1">
                  <span className="text-xs font-medium text-muted">
                    标签（逗号分隔）
                  </span>
                  <input
                    type="text"
                    value={modTags}
                    onChange={(e) => setModTags(e.target.value)}
                    placeholder="EMC, 选型指南, 实战"
                    className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:border-amber"
                  />
                </label>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-muted">
                    Markdown 正文（支持 KaTeX 公式与表格）
                  </span>
                  <button
                    type="button"
                    onClick={() => setModPreview((v) => !v)}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded border border-line text-xs text-muted hover:text-ink"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    {modPreview ? '返回编辑' : '预览效果'}
                  </button>
                </div>

                {modPreview ? (
                  <div className="min-h-[200px] max-h-[300px] overflow-y-auto rounded-lg border border-line bg-canvas p-3">
                    <MarkdownView content={modContent} />
                  </div>
                ) : (
                  <textarea
                    required
                    rows={9}
                    value={modContent}
                    onChange={(e) => setModContent(e.target.value)}
                    className="w-full rounded-lg border border-line bg-canvas p-3 text-xs sm:text-sm font-mono text-ink focus:outline-none focus:border-amber"
                  />
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-line">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="px-4 py-2 rounded-lg border border-line text-xs font-medium text-muted hover:text-ink"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-amber text-black text-xs font-semibold hover:opacity-90 transition-opacity"
                >
                  保存到本地课程库
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Custom Module Modal */}
      {viewingModule && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-3"
          onClick={() => setViewingModule(null)}
          role="dialog"
          aria-modal="true"
          aria-label={viewingModule.title}
        >
          <div
            className="w-full max-w-3xl rounded-2xl border border-line bg-surface shadow-2xl overflow-hidden flex flex-col max-h-[88vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 border-b border-line bg-panel/70 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-xs font-mono text-cyan">
                  {STAGE_META_MAP[viewingModule.stageId].code} ·{' '}
                  {STAGE_META_MAP[viewingModule.stageId].title}
                </div>
                <h3 className="text-base font-bold text-ink truncate">
                  {viewingModule.title}
                </h3>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => exportModuleMd(viewingModule)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-line bg-surface text-xs text-ink hover:border-amber"
                >
                  <Download className="w-3.5 h-3.5" />
                  导出
                </button>
                <button
                  type="button"
                  onClick={() => setViewingModule(null)}
                  className="p-1.5 rounded-lg text-muted hover:text-ink"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-6">
              <MarkdownView content={viewingModule.markdownContent} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
