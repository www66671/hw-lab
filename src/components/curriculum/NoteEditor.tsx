import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  CheckCircle2,
  CheckSquare,
  Columns,
  Download,
  Edit3,
  Eye,
  Save,
  Sigma,
  Table
} from 'lucide-react';
import { NODE_MAP } from '../../data/curriculum';
import { useAppStore } from '../../store/useAppStore';
import type { NodeId } from '../../types';
import { MarkdownView } from '../common/MarkdownView';

interface NoteEditorProps {
  nodeId: NodeId;
  compact?: boolean;
}

type EditorMode = 'edit' | 'split' | 'preview';

const SNIPPETS: {
  id: string;
  label: string;
  icon: React.ReactNode;
  content: string;
}[] = [
  {
    id: 'formula',
    label: '+公式块 $$',
    icon: <Sigma className="w-3 h-3" />,
    content: String.raw`
$$
V_{\text{out}} = V_{\text{in}} \cdot \frac{R_2}{R_1 + R_2}
$$
`
  },
  {
    id: 'table',
    label: '+表格',
    icon: <Table className="w-3 h-3" />,
    content: `
| 器件型号 | 关键参数 | 典型工况表现 | 选型结论 |
| --- | --- | --- | --- |
| 示例器件 A | 参数 1 | 实测稳定 | 推荐 |
| 示例器件 B | 参数 2 | 裕量偏紧 | 慎用 |
`
  },
  {
    id: 'checklist',
    label: '+避坑Checklist',
    icon: <CheckSquare className="w-3 h-3" />,
    content: `
### 工程避坑核对
- [ ] 降额裕量核对（电压/电流/结温 $\\le 125^\\circ\\text{C}$）
- [ ] 高频回流路径与去耦电容位置检查
- [ ] 极限高低温与轻/重载瞬态验证
`
  },
  {
    id: 'waveform',
    label: '+实测波形记录',
    icon: <Activity className="w-3 h-3" />,
    content: `
### 示波器实测波形记录
- **测试条件**：$V_{\\text{in}} = $ , $I_{\\text{load}} = $ , 探头方式：接地弹簧环（20 MHz 带宽限制）
- **关键测值**：$V_{\\text{pp}} = $ mV，过冲峰峰值 = V，开关频率 $f_{\\text{sw}} = $ kHz
- **现象与结论**：
`
  }
];

export const NoteEditor: React.FC<NoteEditorProps> = ({
  nodeId,
  compact = false
}) => {
  const savedNote = useAppStore((s) => s.notes[nodeId]);
  const saveNote = useAppStore((s) => s.saveNote);

  const [mode, setMode] = useState<EditorMode>(() => {
    if (compact) return 'edit';
    if (typeof window !== 'undefined' && window.innerWidth < 768) return 'edit';
    return 'split';
  });

  const [draft, setDraft] = useState<string>(savedNote?.content ?? '');
  const [saveState, setSaveState] = useState<'saved' | 'saving'>('saved');

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const lastNodeIdRef = useRef<NodeId>(nodeId);
  const lastSavedContentRef = useRef<string>(savedNote?.content ?? '');
  const debounceTimerRef = useRef<number | null>(null);

  // Reset local draft when switching nodeId or when external sync updates stored note
  useEffect(() => {
    const incoming = savedNote?.content ?? '';
    if (lastNodeIdRef.current !== nodeId) {
      if (debounceTimerRef.current) {
        window.clearTimeout(debounceTimerRef.current);
        debounceTimerRef.current = null;
      }
      lastNodeIdRef.current = nodeId;
      lastSavedContentRef.current = incoming;
      setDraft(incoming);
      setSaveState('saved');
      return;
    }

    if (
      incoming !== lastSavedContentRef.current &&
      draft === lastSavedContentRef.current
    ) {
      lastSavedContentRef.current = incoming;
      setDraft(incoming);
      setSaveState('saved');
    }
  }, [nodeId, savedNote?.content, draft]);

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        window.clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  const handleDraftChange = (nextText: string) => {
    setDraft(nextText);
    setSaveState('saving');
    if (debounceTimerRef.current) {
      window.clearTimeout(debounceTimerRef.current);
    }
    const targetNodeId = nodeId;
    debounceTimerRef.current = window.setTimeout(async () => {
      await saveNote(targetNodeId, nextText);
      lastSavedContentRef.current = nextText;
      setSaveState('saved');
      debounceTimerRef.current = null;
    }, 400);
  };

  const insertSnippet = (snippetText: string) => {
    const el = textareaRef.current;
    if (!el) {
      handleDraftChange(draft + snippetText);
      return;
    }
    const start = el.selectionStart ?? draft.length;
    const end = el.selectionEnd ?? draft.length;
    const next = draft.slice(0, start) + snippetText + draft.slice(end);
    handleDraftChange(next);
    window.requestAnimationFrame(() => {
      el.focus();
      const cursor = start + snippetText.length;
      el.setSelectionRange(cursor, cursor);
    });
  };

  const handleExportMd = () => {
    const nodeTitle = NODE_MAP[nodeId]?.title ?? nodeId;
    const body = draft.trim()
      ? draft
      : `# ${nodeTitle} - 个人工程笔记\n\n（暂无内容）\n`;
    const blob = new Blob([body], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${nodeId}-note.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="rounded-xl border border-line bg-surface overflow-hidden">
      {/* Top Toolbar */}
      <div className="px-3 py-2.5 border-b border-line bg-panel/70 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1 bg-surface rounded-lg p-0.5 border border-line">
          <button
            type="button"
            onClick={() => setMode('edit')}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
              mode === 'edit'
                ? 'bg-amber/15 text-amber'
                : 'text-muted hover:text-ink'
            }`}
          >
            <Edit3 className="w-3.5 h-3.5" />
            编辑
          </button>
          <button
            type="button"
            onClick={() => setMode('split')}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
              compact ? 'hidden xl:inline-flex' : 'hidden md:inline-flex'
            } ${
              mode === 'split'
                ? 'bg-amber/15 text-amber'
                : 'text-muted hover:text-ink'
            }`}
          >
            <Columns className="w-3.5 h-3.5" />
            分屏
          </button>
          <button
            type="button"
            onClick={() => setMode('preview')}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
              mode === 'preview'
                ? 'bg-amber/15 text-amber'
                : 'text-muted hover:text-ink'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            预览
          </button>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1 text-[11px] text-muted">
            {saveState === 'saving' ? (
              <>
                <Save className="w-3 h-3 text-amber animate-pulse" />
                正在保存...
              </>
            ) : (
              <>
                <CheckCircle2 className="w-3 h-3 text-green" />
                已自动保存至本地 IndexedDB
              </>
            )}
          </span>

          <button
            type="button"
            onClick={handleExportMd}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-line bg-surface text-xs font-medium text-ink hover:border-amber/60 hover:text-amber transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            导出 .md
          </button>
        </div>
      </div>

      {/* Quick Snippet Toolbar */}
      {mode !== 'preview' && (
        <div className="px-3 py-2 border-b border-line bg-canvas/50 flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] text-muted mr-1">快捷模板：</span>
          {SNIPPETS.map((snip) => (
            <button
              key={snip.id}
              type="button"
              onClick={() => insertSnippet(snip.content)}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-line bg-surface text-[11px] font-medium text-muted hover:text-ink hover:border-cyan/60 transition-colors"
            >
              {snip.icon}
              {snip.label}
            </button>
          ))}
        </div>
      )}

      {/* Editor / Preview Area */}
      <div
        className={
          mode === 'split'
            ? 'grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-line'
            : ''
        }
      >
        {(mode === 'edit' || mode === 'split') && (
          <div className="p-2.5">
            <textarea
              ref={textareaRef}
              value={draft}
              onChange={(e) => handleDraftChange(e.target.value)}
              placeholder={`在此记录「${NODE_MAP[nodeId]?.title ?? nodeId}」的电路笔记、计算推导或实测波形总结（支持 Markdown 与 $LaTeX$ 公式）...`}
              rows={compact ? 12 : 10}
              className="w-full min-h-[220px] resize-y rounded-lg border border-line bg-canvas p-3 text-xs sm:text-sm font-mono text-ink placeholder:text-muted/70 focus:outline-none focus:border-amber leading-relaxed"
            />
          </div>
        )}

        {(mode === 'preview' || mode === 'split') && (
          <div className="p-3.5 min-h-[220px] max-h-[460px] overflow-y-auto bg-surface">
            {draft.trim() ? (
              <MarkdownView content={draft} />
            ) : (
              <div className="h-44 flex items-center justify-center text-xs text-muted">
                暂无笔记内容，切换至“编辑”模式开始记录。
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
