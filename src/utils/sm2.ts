import type { FlashcardState, SrsRating } from '../types';

export function getTodayDateStr(referenceDate = new Date()): string {
  const year = referenceDate.getFullYear();
  const month = String(referenceDate.getMonth() + 1).padStart(2, '0');
  const day = String(referenceDate.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDaysToDateStr(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  dt.setDate(dt.getDate() + Math.max(0, Math.round(days)));
  return getTodayDateStr(dt);
}

export function createInitialFlashcardState(
  cardId: string,
  todayStr = getTodayDateStr()
): FlashcardState {
  return {
    cardId,
    easeFactor: 2.5,
    intervalDays: 0,
    repetitions: 0,
    lapses: 0,
    dueDate: todayStr,
    state: 'new'
  };
}

export function reviewCardSm2(
  prev: FlashcardState,
  rating: SrsRating,
  todayStr = getTodayDateStr()
): FlashcardState {
  let easeFactor = prev.easeFactor || 2.5;
  let repetitions = prev.repetitions || 0;
  let intervalDays = prev.intervalDays || 0;
  let lapses = prev.lapses || 0;
  let state: FlashcardState['state'] = prev.state;

  // Map 1..4 to SM-2 quality (1->1, 2->3, 3->4, 4->5)
  const qualityMap: Record<SrsRating, number> = {
    1: 1,
    2: 3,
    3: 4,
    4: 5
  };
  const q = qualityMap[rating];

  if (rating === 1) {
    // Again: reset repetition streak, record lapse, due immediately/today
    repetitions = 0;
    intervalDays = 0;
    lapses += 1;
    easeFactor = Math.max(1.3, easeFactor - 0.2);
    state = prev.state === 'new' ? 'learning' : 'relearning';
  } else {
    if (repetitions === 0) {
      intervalDays = rating === 2 ? 1 : rating === 3 ? 1 : 4;
      repetitions = 1;
    } else if (repetitions === 1) {
      intervalDays = rating === 2 ? 3 : rating === 3 ? 6 : 8;
      repetitions = 2;
    } else {
      const mult = rating === 2 ? 0.8 : rating === 4 ? 1.3 : 1.0;
      intervalDays = Math.max(1, Math.round(intervalDays * easeFactor * mult));
      repetitions += 1;
    }

    easeFactor = easeFactor + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02));
    easeFactor = Math.max(1.3, Math.min(3.0, Number(easeFactor.toFixed(2))));
    state = 'review';
  }

  const dueDate = intervalDays === 0 ? todayStr : addDaysToDateStr(todayStr, intervalDays);

  return {
    cardId: prev.cardId,
    easeFactor,
    intervalDays,
    repetitions,
    lapses,
    dueDate,
    lastReviewedAt: Date.now(),
    state
  };
}

function formatIntervalLabel(days: number, rating: SrsRating): string {
  if (rating === 1 || days <= 0) return '10分钟';
  if (days === 1) return '1天';
  if (days < 30) return `${days}天`;
  const months = (days / 30).toFixed(1).replace(/\.0$/, '');
  return `${months}个月`;
}

export function previewIntervals(
  prev: FlashcardState,
  todayStr = getTodayDateStr()
): Record<SrsRating, string> {
  const ratings: SrsRating[] = [1, 2, 3, 4];
  const result = {} as Record<SrsRating, string>;
  for (const r of ratings) {
    const next = reviewCardSm2(prev, r, todayStr);
    result[r] = formatIntervalLabel(next.intervalDays, r);
  }
  return result;
}

export function isCardDue(
  state: FlashcardState | undefined,
  todayStr = getTodayDateStr()
): boolean {
  if (!state) return true;
  return state.dueDate <= todayStr;
}

export function build14DayForecast(
  allCardIds: string[],
  states: Record<string, FlashcardState>,
  todayStr = getTodayDateStr()
): { date: string; label: string; count: number }[] {
  const counts: Record<string, number> = {};
  const dates: string[] = [];

  for (let i = 0; i < 14; i++) {
    const d = addDaysToDateStr(todayStr, i);
    dates.push(d);
    counts[d] = 0;
  }

  for (const cardId of allCardIds) {
    const st = states[cardId];
    if (!st) {
      // New cards count towards today's queue
      counts[todayStr] = (counts[todayStr] ?? 0) + 1;
      continue;
    }
    if (st.dueDate <= todayStr) {
      counts[todayStr] = (counts[todayStr] ?? 0) + 1;
    } else if (counts[st.dueDate] !== undefined) {
      counts[st.dueDate] += 1;
    }
  }

  return dates.map((date, idx) => {
    const [, m, d] = date.split('-');
    const label = idx === 0 ? '今日' : idx === 1 ? '明日' : `${Number(m)}/${Number(d)}`;
    return {
      date,
      label,
      count: counts[date] ?? 0
    };
  });
}
