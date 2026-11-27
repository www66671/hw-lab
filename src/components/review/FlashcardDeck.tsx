import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  HelpCircle,
  Keyboard,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { NODE_MAP, STAGE_META_MAP } from '../../data/curriculum';
import { useAppStore } from '../../store/useAppStore';
import type { NodeId, SrsRating, StageId } from '../../types';
import { createInitialFlashcardState, previewIntervals } from '../../utils/sm2';
import { MathBlock } from '../common/MathBlock';

export interface UnifiedFlashcard {
  id: string;
  stageId: StageId;
  nodeId?: NodeId;
  categoryLabel: string;
  front: string;
  back: string;
  formulaLatex?: string;
  hint?: string;
  isCustom?: boolean;
}

interface FlashcardDeckProps {
  cards: UnifiedFlashcard[];
  onExit: () => void;
  title?: string;
}

const RATING_CONFIG: {
  rating: SrsRating;
  label: string;
  keyHint: string;
  btnClass: string;
}[] = [
  {
    rating: 1,
    label: '重来',
    keyHint: '1',
    btnClass:
      'border-red/40 bg-red/10 text-red hover:bg-red/20 active:scale-[0.98]',
  },
  {
    rating: 2,
    label: '困难',
    keyHint: '2',
    btnClass:
      'border-amber/40 bg-amber/10 text-amber hover:bg-amber/20 active:scale-[0.98]',
  },
  {
    rating: 3,
    label: '良好',
    keyHint: '3',
    btnClass:
      'border-green/40 bg-green/10 text-green hover:bg-green/20 active:scale-[0.98]',
  },
  {
    rating: 4,
    label: '简单',
    keyHint: '4',
    btnClass:
      'border-cyan/40 bg-cyan/10 text-cyan hover:bg-cyan/20 active:scale-[0.98]',
  },
];

export const FlashcardDeck: React.FC<FlashcardDeckProps> = ({
  cards,
  onExit,
  title = '间隔重复闪卡训练',
}) => {
  const flashcardStates = useAppStore((s) => s.flashcardStates);
  const rateFlashcard = useAppStore((s) => s.rateFlashcard);
  const selectNode = useAppStore((s) => s.selectNode);

  const [queue, setQueue] = useState<UnifiedFlashcard[]>(() => cards);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [sessionStats, setSessionStats] = useState<Record<SrsRating, number>>({
    1: 0,
    2: 0,
    3: 0,
    4: 0,
  });
  const [againIds, setAgainIds] = useState<string[]>([]);

  // Touch swipe tracking
  const [dragDx, setDragDx] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const swipeAxisRef = useRef<'none' | 'horizontal' | 'vertical'>('none');
  const didSwipeRef = useRef(false);

  useEffect(() => {
    setQueue(cards);
    setCurrentIndex(0);
    setFlipped(false);
    setShowHint(false);
    setDragDx(0);
    setIsDragging(false);
    setSessionStats({ 1: 0, 2: 0, 3: 0, 4: 0 });
    setAgainIds([]);
  }, [cards]);

  const currentCard = queue[currentIndex];
  const isFinished = queue.length === 0 || currentIndex >= queue.length;

  const currentState = useMemo(() => {
    if (!currentCard) return createInitialFlashcardState('empty');
    return (
      flashcardStates[currentCard.id] ??
      createInitialFlashcardState(currentCard.id)
    );
  }, [currentCard, flashcardStates]);

  const intervalPreviews = useMemo(
    () => previewIntervals(currentState),
    [currentState]
  );

  const handleRate = useCallback(
    async (rating: SrsRating) => {
      if (!currentCard || submitting) return;
      setSubmitting(true);
      try {
        await rateFlashcard(currentCard.id, rating);
        setSessionStats((prev) => ({
          ...prev,
          [rating]: prev[rating] + 1,
        }));
        if (rating === 1) {
          setAgainIds((prev) =>
            prev.includes(currentCard.id) ? prev : [...prev, currentCard.id]
          );
        }
        setFlipped(false);
        setShowHint(false);
        setDragDx(0);
        setIsDragging(false);
        setCurrentIndex((idx) => idx + 1);
      } finally {
        setSubmitting(false);
      }
    },
    [currentCard, rateFlashcard, submitting]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isFinished || !currentCard) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        setFlipped((f) => !f);
        return;
      }

      if (flipped && !submitting) {
        if (e.key === '1') void handleRate(1);
        else if (e.key === '2') void handleRate(2);
        else if (e.key === '3') void handleRate(3);
        else if (e.key === '4') void handleRate(4);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isFinished, currentCard, flipped, submitting, handleRate]);

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (submitting || e.touches.length !== 1) return;
    const t = e.touches[0];
    touchStartRef.current = { x: t.clientX, y: t.clientY };
    swipeAxisRef.current = 'none';
    didSwipeRef.current = false;
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!touchStartRef.current || submitting || e.touches.length !== 1) return;
    const t = e.touches[0];
    const dx = t.clientX - touchStartRef.current.x;
    const dy = t.clientY - touchStartRef.current.y;

    if (swipeAxisRef.current === 'none') {
      if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.15) {
        swipeAxisRef.current = 'horizontal';
      } else if (Math.abs(dy) > 10) {
        swipeAxisRef.current = 'vertical';
      }
    }

    if (swipeAxisRef.current === 'horizontal') {
      didSwipeRef.current = true;
      setIsDragging(true);
      setDragDx(Math.max(-180, Math.min(180, dx)));
    }
  };

  const handleTouchEnd = () => {
    if (!touchStartRef.current) return;
    const finalDx = dragDx;
    const wasHorizontal = swipeAxisRef.current === 'horizontal';
    touchStartRef.current = null;
    swipeAxisRef.current = 'none';
    setIsDragging(false);

    if (wasHorizontal && Math.abs(finalDx) > 85) {
      const rating: SrsRating = finalDx < 0 ? 1 : 3;
      if (!flipped) {
        setFlipped(true);
      }
      setDragDx(0);
      void handleRate(rating);
      return;
    }

    setDragDx(0);
  };

  const handleRetryAgainCards = () => {
    const retryCards = queue.filter((c) => againIds.includes(c.id));
    if (retryCards.length === 0) return;
    setQueue(retryCards);
    setCurrentIndex(0);
    setFlipped(false);
    setShowHint(false);
    setDragDx(0);
    setSessionStats({ 1: 0, 2: 0, 3: 0, 4: 0 });
    setAgainIds([]);
  };

  if (queue.length === 0) {
    return (
      <div className="max-w-2xl mx-auto p-6 rounded-xl bg-surface border border-line text-center space-y-4">
        <CheckCircle2 className="w-10 h-10 text-green mx-auto" />
        <div>
          <h3 className="text-lg font-semibold text-ink">当前筛选下暂无卡片</h3>
          <p className="text-sm text-muted mt-1">
            可以切换筛选条件为「全库练习」或新建自建闪卡。
          </p>
        </div>
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-panel border border-line text-sm font-medium text-ink hover:border-amber transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>返回复习中心</span>
        </button>
      </div>
    );
  }

  if (isFinished) {
    const totalReviewed =
      sessionStats[1] + sessionStats[2] + sessionStats[3] + sessionStats[4];
    const passCount = sessionStats[3] + sessionStats[4];
    const passRate =
      totalReviewed > 0 ? Math.round((passCount / totalReviewed) * 100) : 0;

    return (
      <div className="max-w-2xl mx-auto p-5 sm:p-8 rounded-2xl bg-surface border border-line shadow-lg space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-green/15 text-green flex items-center justify-center mx-auto">
            <Sparkles className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold text-ink">本轮闪卡复习完成</h2>
          <p className="text-sm text-muted">
            已按 SM-2 遗忘曲线自动更新全部 {totalReviewed} 张卡片的下次复习时间
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3 rounded-xl bg-panel border border-line text-center">
            <div className="text-xs text-muted">总计复习</div>
            <div className="text-xl font-mono font-bold text-ink mt-1">
              {totalReviewed}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-panel border border-line text-center">
            <div className="text-xs text-muted">掌握率 (良好/简单)</div>
            <div className="text-xl font-mono font-bold text-green mt-1">
              {passRate}%
            </div>
          </div>
          <div className="p-3 rounded-xl bg-panel border border-line text-center">
            <div className="text-xs text-muted">困难</div>
            <div className="text-xl font-mono font-bold text-amber mt-1">
              {sessionStats[2]}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-panel border border-line text-center">
            <div className="text-xs text-muted">需重来</div>
            <div className="text-xl font-mono font-bold text-red mt-1">
              {sessionStats[1]}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          {againIds.length > 0 && (
            <button
              type="button"
              onClick={handleRetryAgainCards}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-red/15 text-red border border-red/30 text-sm font-medium hover:bg-red/25 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>再练一遍「重来」卡片 ({againIds.length})</span>
            </button>
          )}
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-amber text-canvas text-sm font-semibold hover:opacity-90 transition-opacity"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>返回复习中心</span>
          </button>
        </div>
      </div>
    );
  }

  const stageMeta = STAGE_META_MAP[currentCard.stageId];
  const nodeMeta = currentCard.nodeId ? NODE_MAP[currentCard.nodeId] : undefined;
  const progressPct = Math.round(((currentIndex + 1) / queue.length) * 100);
  const swipeHintLeft = dragDx < -20;
  const swipeHintRight = dragDx > 20;

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface border border-line text-xs sm:text-sm text-muted hover:text-ink transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>退出</span>
        </button>

        <div className="text-xs sm:text-sm font-medium text-ink truncate max-w-[200px] sm:max-w-none">
          {title}
        </div>

        <div className="text-xs font-mono text-amber font-semibold px-2.5 py-1 rounded-md bg-amber/10 border border-amber/25">
          {currentIndex + 1} / {queue.length}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-2 rounded-full bg-panel overflow-hidden border border-line">
        <div
          className="h-full bg-amber transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Swipeable Flashcard Container */}
      <div className="relative select-none">
        {swipeHintLeft && (
          <div
            className="pointer-events-none absolute top-4 right-4 z-20 px-3 py-1.5 rounded-lg border-2 border-red bg-red/15 text-red text-xs sm:text-sm font-bold shadow-md"
            style={{ opacity: Math.min(1, Math.abs(dragDx) / 85) }}
          >
            ← 左滑 重来
          </div>
        )}
        {swipeHintRight && (
          <div
            className="pointer-events-none absolute top-4 left-4 z-20 px-3 py-1.5 rounded-lg border-2 border-green bg-green/15 text-green text-xs sm:text-sm font-bold shadow-md"
            style={{ opacity: Math.min(1, Math.abs(dragDx) / 85) }}
          >
            → 右滑 良好
          </div>
        )}

        <div
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onClick={() => {
            if (didSwipeRef.current) {
              didSwipeRef.current = false;
              return;
            }
            setFlipped((f) => !f);
          }}
          style={{
            transform: `translateX(${dragDx}px) rotate(${(dragDx * 0.04).toFixed(2)}deg)`,
            transition: isDragging ? 'none' : 'transform 200ms ease-out',
            touchAction: 'pan-y',
          }}
          className={`min-h-[300px] sm:min-h-[340px] rounded-2xl border p-5 sm:p-7 flex flex-col justify-between cursor-pointer shadow-lg transition-colors ${
            swipeHintLeft
              ? 'border-red/60 bg-surface'
              : swipeHintRight
                ? 'border-green/60 bg-surface'
                : 'border-line bg-surface hover:border-amber/50'
          }`}
        >
          {/* Card Header Metadata */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-line/70">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="px-2 py-0.5 rounded text-[11px] font-mono font-semibold bg-amber/15 text-amber border border-amber/30">
                {stageMeta?.code ?? currentCard.stageId}
              </span>
              <span className="px-2 py-0.5 rounded text-[11px] bg-panel text-cyan border border-line">
                {currentCard.categoryLabel}
              </span>
              {currentCard.isCustom && (
                <span className="px-2 py-0.5 rounded text-[11px] bg-green/10 text-green border border-green/30">
                  自建卡
                </span>
              )}
            </div>

            {nodeMeta && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  selectNode(nodeMeta.id);
                }}
                className="inline-flex items-center gap-1 text-[11px] text-muted hover:text-cyan transition-colors"
              >
                <span className="truncate max-w-[140px] sm:max-w-[220px]">
                  {nodeMeta.title}
                </span>
                <ExternalLink className="w-3 h-3 shrink-0" />
              </button>
            )}
          </div>

          {/* Card Body */}
          <div className="flex-1 py-5 flex flex-col justify-center space-y-4">
            <div>
              <div className="text-[11px] font-mono uppercase tracking-wider text-muted mb-1.5">
                {flipped ? '问题' : '点击卡片或按空格显示答案'}
              </div>
              <p className="text-base sm:text-lg font-semibold text-ink leading-relaxed whitespace-pre-line">
                {currentCard.front}
              </p>
            </div>

            {!flipped && currentCard.hint && (
              <div>
                {showHint ? (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="p-3 rounded-lg bg-panel border border-line text-xs sm:text-sm text-amber"
                  >
                    提示：{currentCard.hint}
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowHint(true);
                    }}
                    className="inline-flex items-center gap-1 text-xs text-muted hover:text-amber transition-colors"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>查看提示</span>
                  </button>
                )}
              </div>
            )}

            {flipped && (
              <div className="pt-4 border-t border-dashed border-line space-y-3">
                <div className="text-[11px] font-mono uppercase tracking-wider text-green">
                  答案与工程解析
                </div>
                <p className="text-sm sm:text-base text-ink/95 leading-relaxed whitespace-pre-line">
                  {currentCard.back}
                </p>
                {currentCard.formulaLatex && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="p-3 rounded-xl bg-panel border border-line"
                  >
                    <MathBlock tex={currentCard.formulaLatex} />
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Card Footer */}
          <div className="pt-3 border-t border-line/70 flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted">
            <span className="font-mono">
              已复习 {currentState.repetitions} 次 · EF {currentState.easeFactor.toFixed(2)}
            </span>
            <span className="sm:hidden">左右滑动快速评分（左重来 / 右良好）</span>
            <span className="hidden sm:inline-flex items-center gap-1">
              <Keyboard className="w-3.5 h-3.5" />
              <span>Space 翻面 · 1~4 评分</span>
            </span>
          </div>
        </div>
      </div>

      {/* Action / Rating Bar */}
      {!flipped ? (
        <button
          type="button"
          onClick={() => setFlipped(true)}
          className="w-full py-3.5 rounded-xl bg-amber text-canvas font-semibold text-sm sm:text-base hover:opacity-90 active:scale-[0.99] transition-all shadow"
        >
          显示答案 (Space)
        </button>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {RATING_CONFIG.map((item) => (
            <button
              key={item.rating}
              type="button"
              disabled={submitting}
              onClick={() => void handleRate(item.rating)}
              className={`flex flex-col items-center justify-center py-2.5 px-3 rounded-xl border transition-all disabled:opacity-50 ${item.btnClass}`}
            >
              <div className="flex items-center gap-1.5 text-sm font-semibold">
                <span className="hidden sm:inline-flex items-center justify-center w-4 h-4 rounded text-[10px] font-mono border border-current/40">
                  {item.keyHint}
                </span>
                <span>{item.label}</span>
              </div>
              <span className="text-[11px] font-mono opacity-85 mt-0.5">
                {intervalPreviews[item.rating]}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
