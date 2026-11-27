import React, { useEffect, useMemo, useState } from 'react';
import { Eye, Plus, Save, X } from 'lucide-react';
import { ALL_NODES, ALL_STAGES } from '../../data/curriculum';
import { useAppStore } from '../../store/useAppStore';
import type { CustomFlashcard, StageId } from '../../types';
import { MathBlock } from '../common/MathBlock';

interface CustomCardModalProps {
  open: boolean;
  onClose: () => void;
  initialCard?: CustomFlashcard | null;
}

export const CustomCardModal: React.FC<CustomCardModalProps> = ({
  open,
  onClose,
  initialCard = null,
}) => {
  const addCustomFlashcard = useAppStore((s) => s.addCustomFlashcard);
  const updateCustomFlashcard = useAppStore((s) => s.updateCustomFlashcard);

  const [stageId, setStageId] = useState<StageId>('stage-1');
  const [nodeId, setNodeId] = useState<string>('');
  const [front, setFront] = useState('');
  const [back, setBack] = useState('');
  const [formulaLatex, setFormulaLatex] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    if (initialCard) {
      setStageId(initialCard.stageId);
      setNodeId(initialCard.nodeId ?? '');
      setFront(initialCard.front);
      setBack(initialCard.back);
      setFormulaLatex(initialCard.formulaLatex ?? '');
      setTagsInput(initialCard.tags.join(', '));
    } else {
      setStageId('stage-1');
      setNodeId('');
      setFront('');
      setBack('');
      setFormulaLatex('');
      setTagsInput('');
    }
    setError('');
    setSaving(false);
  }, [open, initialCard]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const stageNodes = useMemo(
    () => ALL_NODES.filter((n) => n.stageId === stageId),
    [stageId]
  );

  const handleStageChange = (nextStage: StageId) => {
    setStageId(nextStage);
    const valid = ALL_NODES.some(
      (n) => n.stageId === nextStage && n.id === nodeId
    );
    if (!valid) {
      setNodeId('');
    }
  };

  if (!open) return null;

  const parsedTags = tagsInput
    .split(/[,，]/)
    .map((t) => t.trim())
    .filter(Boolean);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedFront = front.trim();
    const trimmedBack = back.trim();

    if (!trimmedFront) {
      setError('请填写闪卡正面问题或概念提示');
      return;
    }
    if (!trimmedBack) {
      setError('请填写闪卡背面答案或工程解析');
      return;
    }

    setSaving(true);
    setError('');
    try {
      const payload = {
        stageId,
        nodeId: nodeId.trim() ? nodeId.trim() : undefined,
        front: trimmedFront,
        back: trimmedBack,
        formulaLatex: formulaLatex.trim() ? formulaLatex.trim() : undefined,
        tags: parsedTags,
      };

      if (initialCard) {
        await updateCustomFlashcard(initialCard.id, payload);
      } else {
        await addCustomFlashcard(payload);
      }
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : '保存失败，请重试');
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="custom-card-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl max-h-[92vh] flex flex-col rounded-xl bg-surface border border-line shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 sm:px-5 border-b border-line bg-panel">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-amber/15 text-amber">
              {initialCard ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            </span>
            <div>
              <h2
                id="custom-card-modal-title"
                className="text-sm sm:text-base font-semibold text-ink"
              >
                {initialCard ? '编辑自建闪卡' : '新建自建闪卡'}
              </h2>
              <p className="text-xs text-muted">
                支持关联知识阶段、节点与 LaTeX 公式实时渲染
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-muted hover:text-ink hover:bg-surface transition-colors"
            aria-label="关闭弹窗"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4"
        >
          {error && (
            <div className="px-3 py-2 rounded-lg border border-red/40 bg-red/10 text-red text-xs sm:text-sm">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-muted mb-1.5">
                所属阶段 <span className="text-red">*</span>
              </label>
              <select
                value={stageId}
                onChange={(e) => handleStageChange(e.target.value as StageId)}
                className="w-full px-3 py-2 rounded-lg bg-panel border border-line text-sm text-ink focus:outline-none focus:border-amber"
              >
                {ALL_STAGES.map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.code} · {st.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-muted mb-1.5">
                关联知识点（可选）
              </label>
              <select
                value={nodeId}
                onChange={(e) => setNodeId(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-panel border border-line text-sm text-ink focus:outline-none focus:border-amber"
              >
                <option value="">不绑定具体节点</option>
                {stageNodes.map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-muted mb-1.5">
              正面问题 / 工程现象 <span className="text-red">*</span>
            </label>
            <textarea
              value={front}
              onChange={(e) => setFront(e.target.value)}
              rows={3}
              placeholder="例如：为什么高速 SPI 时钟走线串联 22Ω~33Ω 阻尼电阻能抑制过冲振铃？"
              className="w-full px-3 py-2.5 rounded-lg bg-panel border border-line text-sm text-ink placeholder:text-muted/60 focus:outline-none focus:border-amber resize-y"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-muted mb-1.5">
              背面答案 / 设计准则 <span className="text-red">*</span>
            </label>
            <textarea
              value={back}
              onChange={(e) => setBack(e.target.value)}
              rows={4}
              placeholder="输入核心物理机制、典型工程参数或选型避坑结论..."
              className="w-full px-3 py-2.5 rounded-lg bg-panel border border-line text-sm text-ink placeholder:text-muted/60 focus:outline-none focus:border-amber resize-y"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-medium text-muted">
                公式 LaTeX（可选）
              </label>
              <span className="text-[11px] font-mono text-muted">
                无需包裹 $ 符号
              </span>
            </div>
            <input
              type="text"
              value={formulaLatex}
              onChange={(e) => setFormulaLatex(e.target.value)}
              placeholder={String.raw`例如：\Delta V_L = L \frac{di}{dt},\quad R_s + R_o \approx Z_0`}
              className="w-full px-3 py-2 rounded-lg bg-panel border border-line text-sm font-mono text-ink placeholder:text-muted/60 focus:outline-none focus:border-amber"
            />
            {formulaLatex.trim() && (
              <div className="mt-2 p-3 rounded-lg bg-canvas border border-line">
                <div className="flex items-center gap-1.5 text-[11px] text-cyan mb-1">
                  <Eye className="w-3.5 h-3.5" />
                  <span>公式实时预览</span>
                </div>
                <MathBlock tex={formulaLatex} className="text-ink" />
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-muted mb-1.5">
              标签（逗号分隔，可选）
            </label>
            <input
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="例如：SI, 源端端接, 示波器实测"
              className="w-full px-3 py-2 rounded-lg bg-panel border border-line text-sm text-ink placeholder:text-muted/60 focus:outline-none focus:border-amber"
            />
            {parsedTags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {parsedTags.map((tag, idx) => (
                  <span
                    key={`${tag}-${idx}`}
                    className="px-2 py-0.5 rounded-md text-[11px] bg-amber/10 text-amber border border-amber/25"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-line">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-sm font-medium border border-line bg-panel text-muted hover:text-ink transition-colors"
            >
              取消
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-amber text-canvas hover:opacity-90 disabled:opacity-50 transition-opacity"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? '保存中...' : initialCard ? '保存修改' : '创建闪卡'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
