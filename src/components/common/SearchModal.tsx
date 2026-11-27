import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CornerDownLeft,
  FileText,
  HelpCircle,
  Layers,
  Search,
  Sigma,
  Sparkles,
  X
} from 'lucide-react';
import { searchEverything, type SearchResultItem } from '../../data/curriculum';
import { useAppStore } from '../../store/useAppStore';

const KIND_STYLES: Record<
  SearchResultItem['kind'],
  { badgeCls: string; icon: React.ReactNode }
> = {
  node: {
    badgeCls: 'border-cyan/40 bg-cyan/10 text-cyan',
    icon: <BookOpen className="w-4 h-4 text-cyan" />
  },
  formula: {
    badgeCls: 'border-amber/40 bg-amber/10 text-amber',
    icon: <Sigma className="w-4 h-4 text-amber" />
  },
  note: {
    badgeCls: 'border-green/40 bg-green/10 text-green',
    icon: <FileText className="w-4 h-4 text-green" />
  },
  flashcard: {
    badgeCls: 'border-amber/40 bg-amber/10 text-amber',
    icon: <Layers className="w-4 h-4 text-amber" />
  },
  quiz: {
    badgeCls: 'border-cyan/40 bg-cyan/10 text-cyan',
    icon: <HelpCircle className="w-4 h-4 text-cyan" />
  },
  wrong: {
    badgeCls: 'border-red/40 bg-red/10 text-red',
    icon: <AlertCircle className="w-4 h-4 text-red" />
  },
  'custom-module': {
    badgeCls: 'border-green/40 bg-green/10 text-green',
    icon: <Sparkles className="w-4 h-4 text-green" />
  }
};

export const SearchModal: React.FC = () => {
  const searchOpen = useAppStore((s) => s.searchOpen);
  const setSearchOpen = useAppStore((s) => s.setSearchOpen);
  const notes = useAppStore((s) => s.notes);
  const customFlashcards = useAppStore((s) => s.customFlashcards);
  const wrongQuestions = useAppStore((s) => s.wrongQuestions);
  const customModules = useAppStore((s) => s.customModules);
  const selectNode = useAppStore((s) => s.selectNode);
  const setActiveTab = useAppStore((s) => s.setActiveTab);

  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const results = useMemo(
    () =>
      searchEverything(query, {
        notes,
        customFlashcards,
        wrongQuestions,
        customModules
      }),
    [query, notes, customFlashcards, wrongQuestions, customModules]
  );

  // Global Ctrl+K / Cmd+K shortcut
  useEffect(() => {
    const handleGlobalKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(!useAppStore.getState().searchOpen);
      }
    };
    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, [setSearchOpen]);

  // Auto-focus when opened
  useEffect(() => {
    if (searchOpen) {
      setActiveIndex(0);
      const timer = window.setTimeout(() => {
        inputRef.current?.focus();
        inputRef.current?.select();
      }, 20);
      return () => window.clearTimeout(timer);
    }
  }, [searchOpen]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  // Scroll active item into view
  useEffect(() => {
    if (!searchOpen || !listRef.current) return;
    const activeEl = listRef.current.querySelector<HTMLElement>(
      `[data-search-idx="${activeIndex}"]`
    );
    activeEl?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex, searchOpen]);

  const handleSelectItem = useCallback(
    (item: SearchResultItem) => {
      if (
        item.kind === 'node' ||
        item.kind === 'formula' ||
        item.kind === 'note'
      ) {
        if (item.nodeId) {
          selectNode(item.nodeId);
        } else {
          selectNode(null);
        }
      } else if (item.kind === 'flashcard') {
        setActiveTab('review');
      } else if (item.kind === 'quiz' || item.kind === 'wrong') {
        setActiveTab('quiz');
      } else if (item.kind === 'custom-module') {
        selectNode(null);
      }
      setSearchOpen(false);
    },
    [selectNode, setActiveTab, setSearchOpen]
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      setSearchOpen(false);
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (results.length > 0) {
        setActiveIndex((prev) => (prev + 1) % results.length);
      }
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (results.length > 0) {
        setActiveIndex((prev) => (prev - 1 + results.length) % results.length);
      }
      return;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      const target = results[activeIndex];
      if (target) {
        handleSelectItem(target);
      }
    }
  };

  if (!searchOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/65 backdrop-blur-sm p-3 sm:pt-16"
      onClick={() => setSearchOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="全局检索"
    >
      <div
        className="w-full max-w-2xl rounded-2xl border border-line bg-surface shadow-2xl overflow-hidden flex flex-col max-h-[82vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Header */}
        <div className="flex items-center gap-2.5 px-4 py-3 border-b border-line bg-panel/60">
          <Search className="w-4 h-4 text-amber shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="搜索知识节点、公式、个人笔记、闪卡、错题、扩展课程..."
            className="flex-1 min-w-0 bg-transparent text-sm text-ink placeholder:text-muted focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="px-1.5 py-0.5 rounded text-[11px] text-muted hover:text-ink border border-line"
            >
              清空
            </button>
          )}
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            aria-label="关闭搜索"
            className="p-1.5 rounded-lg text-muted hover:text-ink hover:bg-panel transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Result List */}
        <div ref={listRef} className="flex-1 overflow-y-auto p-2 space-y-1">
          {!query.trim() && (
            <div className="px-3 py-1.5 text-[11px] font-medium text-muted uppercase tracking-wider">
              快速跳转推荐节点
            </div>
          )}

          {results.length === 0 ? (
            <div className="py-12 text-center space-y-1.5">
              <p className="text-sm font-medium text-ink">
                未找到与 “{query}” 匹配的内容
              </p>
              <p className="text-xs text-muted">
                尝试搜索：MLCC、Buck、Miller、LDO、SPI、阻容分压、公式符号
              </p>
            </div>
          ) : (
            results.map((item, idx) => {
              const isActive = idx === activeIndex;
              const style = KIND_STYLES[item.kind];
              return (
                <button
                  key={item.id}
                  type="button"
                  data-search-idx={idx}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => handleSelectItem(item)}
                  className={`w-full text-left flex items-center gap-3 px-3 py-2.5 rounded-xl border transition-colors ${
                    isActive
                      ? 'border-amber/60 bg-amber/10'
                      : 'border-transparent hover:bg-panel/70'
                  }`}
                >
                  <div className="w-8 h-8 rounded-lg bg-panel border border-line flex items-center justify-center shrink-0">
                    {style.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-ink truncate">
                        {item.title}
                      </span>
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-medium border shrink-0 ${style.badgeCls}`}
                      >
                        {item.badge}
                      </span>
                    </div>
                    <p className="text-xs text-muted truncate mt-0.5">
                      {item.subtitle}
                    </p>
                  </div>
                  {isActive && (
                    <CornerDownLeft className="w-3.5 h-3.5 text-amber shrink-0" />
                  )}
                </button>
              );
            })
          )}
        </div>

        {/* Keyboard Footer */}
        <div className="px-4 py-2 border-t border-line bg-panel/60 flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted">
          <div className="flex items-center gap-3">
            <span>
              <kbd className="px-1.5 py-0.5 rounded bg-surface border border-line font-mono text-[10px]">
                ↑↓
              </kbd>{' '}
              选择
            </span>
            <span>
              <kbd className="px-1.5 py-0.5 rounded bg-surface border border-line font-mono text-[10px]">
                Enter
              </kbd>{' '}
              跳转
            </span>
            <span>
              <kbd className="px-1.5 py-0.5 rounded bg-surface border border-line font-mono text-[10px]">
                Esc
              </kbd>{' '}
              关闭
            </span>
          </div>
          <span className="font-mono">共 {results.length} 条结果</span>
        </div>
      </div>
    </div>
  );
};
