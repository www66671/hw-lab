import React, { useMemo, useState } from 'react';
import { Calendar, Flame, Trophy } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import type { DailyStudyLog } from '../../types';
import { getTodayDateStr } from '../../utils/sm2';

interface DayCell {
  date: string;
  studyMinutes: number;
  cardsReviewed: number;
  nodesCompleted: number;
  pomodoroCount: number;
  level: 0 | 1 | 2 | 3 | 4;
  isFuture: boolean;
}

const WEEKDAY_LABELS = ['日', '一', '二', '三', '四', '五', '六'];

function parseDateStr(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

function formatDateStr(dt: Date): string {
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function addDays(date: Date, offset: number): Date {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  copy.setDate(copy.getDate() + offset);
  return copy;
}

function getIntensityLevel(minutes: number): 0 | 1 | 2 | 3 | 4 {
  if (minutes <= 0) return 0;
  if (minutes < 15) return 1;
  if (minutes < 30) return 2;
  if (minutes < 60) return 3;
  return 4;
}

function isLogActive(log: DailyStudyLog | undefined): boolean {
  if (!log) return false;
  return (
    log.studyMinutes > 0 ||
    log.cardsReviewed > 0 ||
    log.nodesCompleted > 0 ||
    log.quizzesTaken > 0
  );
}

function getLevelStyle(level: 0 | 1 | 2 | 3 | 4, isFuture: boolean): React.CSSProperties {
  if (isFuture) {
    return {
      backgroundColor: 'transparent',
      borderColor: 'transparent'
    };
  }
  switch (level) {
    case 0:
      return {
        backgroundColor: 'var(--panel)',
        borderColor: 'color-mix(in srgb, var(--line) 75%, transparent)'
      };
    case 1:
      return {
        backgroundColor: 'color-mix(in srgb, var(--green) 24%, var(--panel))',
        borderColor: 'color-mix(in srgb, var(--green) 38%, transparent)'
      };
    case 2:
      return {
        backgroundColor: 'color-mix(in srgb, var(--green) 46%, var(--panel))',
        borderColor: 'color-mix(in srgb, var(--green) 60%, transparent)'
      };
    case 3:
      return {
        backgroundColor: 'color-mix(in srgb, var(--green) 72%, var(--panel))',
        borderColor: 'color-mix(in srgb, var(--green) 82%, transparent)'
      };
    case 4:
      return {
        backgroundColor: 'var(--green)',
        borderColor: 'var(--green)',
        boxShadow: '0 0 6px color-mix(in srgb, var(--green) 45%, transparent)'
      };
  }
}

export const HeatmapChart: React.FC = () => {
  const dailyLogs = useAppStore((s) => s.dailyLogs);
  const todayStr = getTodayDateStr();

  const { weeks, monthLabels, totalActiveDays, currentStreak, longestStreak } = useMemo(() => {
    const todayDate = parseDateStr(todayStr);
    const todayDow = todayDate.getDay(); // 0 (Sun) .. 6 (Sat)
    const currentWeekSunday = addDays(todayDate, -todayDow);
    const startSunday = addDays(currentWeekSunday, -51 * 7);

    const gridWeeks: DayCell[][] = [];
    const labels: { colIndex: number; text: string }[] = [];
    let lastLabeledMonth = -1;

    for (let w = 0; w < 52; w += 1) {
      const col: DayCell[] = [];
      for (let d = 0; d < 7; d += 1) {
        const dt = addDays(startSunday, w * 7 + d);
        const dateStr = formatDateStr(dt);
        const isFuture = dateStr > todayStr;
        const log = dailyLogs[dateStr];
        const minutes = log?.studyMinutes ?? 0;

        col.push({
          date: dateStr,
          studyMinutes: minutes,
          cardsReviewed: log?.cardsReviewed ?? 0,
          nodesCompleted: log?.nodesCompleted ?? 0,
          pomodoroCount: log?.pomodoroCount ?? 0,
          level: getIntensityLevel(minutes),
          isFuture
        });

        // Place month label on the week containing the 1st of a month (or first column)
        const month = dt.getMonth() + 1;
        if (!isFuture && ((w === 0 && d === 0) || (dt.getDate() === 1 && month !== lastLabeledMonth))) {
          const prevCol = labels[labels.length - 1]?.colIndex ?? -99;
          if (w - prevCol >= 3 || w === 0) {
            labels.push({ colIndex: w, text: `${month}月` });
            lastLabeledMonth = month;
          }
        }
      }
      gridWeeks.push(col);
    }

    // Active days within the 52-week grid
    let activeInWindow = 0;
    for (const col of gridWeeks) {
      for (const cell of col) {
        if (!cell.isFuture && isLogActive(dailyLogs[cell.date])) {
          activeInWindow += 1;
        }
      }
    }

    // Current streak (starting today, or yesterday if today not logged yet)
    let curStreak = 0;
    let cursor = isLogActive(dailyLogs[todayStr]) ? todayDate : addDays(todayDate, -1);
    while (isLogActive(dailyLogs[formatDateStr(cursor)])) {
      curStreak += 1;
      cursor = addDays(cursor, -1);
    }

    // Longest streak across all recorded logs
    const sortedActiveDates = Object.values(dailyLogs)
      .filter((log) => isLogActive(log))
      .map((log) => log.date)
      .sort();

    let maxStreak = 0;
    let run = 0;
    let prevDate: Date | null = null;
    for (const dateStr of sortedActiveDates) {
      const dt = parseDateStr(dateStr);
      if (prevDate) {
        const diffDays = Math.round(
          (dt.getTime() - prevDate.getTime()) / (24 * 60 * 60 * 1000)
        );
        run = diffDays === 1 ? run + 1 : 1;
      } else {
        run = 1;
      }
      if (run > maxStreak) maxStreak = run;
      prevDate = dt;
    }

    return {
      weeks: gridWeeks,
      monthLabels: labels,
      totalActiveDays: activeInWindow,
      currentStreak: curStreak,
      longestStreak: maxStreak
    };
  }, [dailyLogs, todayStr]);

  const [selectedDate, setSelectedDate] = useState<string>(todayStr);
  const [hoveredDate, setHoveredDate] = useState<string | null>(null);

  const activeCell = useMemo(() => {
    const targetDate = hoveredDate ?? selectedDate;
    for (const col of weeks) {
      for (const cell of col) {
        if (cell.date === targetDate && !cell.isFuture) {
          return cell;
        }
      }
    }
    const log = dailyLogs[todayStr];
    return {
      date: todayStr,
      studyMinutes: log?.studyMinutes ?? 0,
      cardsReviewed: log?.cardsReviewed ?? 0,
      nodesCompleted: log?.nodesCompleted ?? 0,
      pomodoroCount: log?.pomodoroCount ?? 0,
      level: getIntensityLevel(log?.studyMinutes ?? 0),
      isFuture: false
    };
  }, [hoveredDate, selectedDate, weeks, dailyLogs, todayStr]);

  const monthByCol = useMemo(() => {
    const map = new Map<number, string>();
    for (const item of monthLabels) {
      map.set(item.colIndex, item.text);
    }
    return map;
  }, [monthLabels]);

  return (
    <section className="rounded-xl bg-surface border border-line p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-ink flex items-center gap-2">
            <Calendar className="w-4 h-4 text-green" />
            <span>年度学习脉冲热力图 (52 周)</span>
          </h3>
          <p className="text-xs text-muted mt-0.5">
            点击或悬停任意日期方格查看当日专注时长与闪卡复习量
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-panel border border-line">
            <Calendar className="w-3.5 h-3.5 text-cyan" />
            <span className="text-muted">活跃天数</span>
            <span className="font-mono font-semibold text-ink">{totalActiveDays} 天</span>
          </div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-panel border border-line">
            <Flame className="w-3.5 h-3.5 text-amber" />
            <span className="text-muted">当前连续</span>
            <span className="font-mono font-semibold text-amber">{currentStreak} 天</span>
          </div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-panel border border-line">
            <Trophy className="w-3.5 h-3.5 text-green" />
            <span className="text-muted">最长纪录</span>
            <span className="font-mono font-semibold text-green">{longestStreak} 天</span>
          </div>
        </div>
      </div>

      {/* Scrollable 52x7 Heatmap Grid */}
      <div className="w-full overflow-x-auto pb-2">
        <div className="min-w-max space-y-1.5">
          {/* Month labels row */}
          <div className="flex items-center gap-[3px] pl-6">
            {weeks.map((_, colIdx) => (
              <div
                key={`month-${colIdx}`}
                className="w-[13px] text-[10px] font-mono text-muted whitespace-nowrap overflow-visible"
              >
                {monthByCol.get(colIdx) ?? ''}
              </div>
            ))}
          </div>

          <div className="flex gap-1.5">
            {/* Weekday axis */}
            <div className="grid grid-rows-7 gap-[3px] pr-1 text-[10px] font-mono text-muted select-none">
              {WEEKDAY_LABELS.map((label, idx) => (
                <div
                  key={`dow-${label}`}
                  className="h-[13px] flex items-center justify-end leading-none"
                >
                  {idx % 2 === 1 ? label : ''}
                </div>
              ))}
            </div>

            {/* 52 weeks x 7 days */}
            <div className="flex gap-[3px]">
              {weeks.map((col, colIdx) => (
                <div key={`week-${colIdx}`} className="grid grid-rows-7 gap-[3px]">
                  {col.map((cell) => {
                    const isSelected = !cell.isFuture && activeCell.date === cell.date;
                    return (
                      <button
                        key={cell.date}
                        type="button"
                        disabled={cell.isFuture}
                        onClick={() => setSelectedDate(cell.date)}
                        onMouseEnter={() => setHoveredDate(cell.date)}
                        onMouseLeave={() => setHoveredDate(null)}
                        onFocus={() => setHoveredDate(cell.date)}
                        onBlur={() => setHoveredDate(null)}
                        aria-label={`${cell.date} · ${cell.studyMinutes} 分钟 · ${cell.cardsReviewed} 张闪卡`}
                        title={`${cell.date} · ${cell.studyMinutes} 分钟 · ${cell.cardsReviewed} 张闪卡`}
                        style={getLevelStyle(cell.level, cell.isFuture)}
                        className={`w-[13px] h-[13px] rounded-[3px] border transition-transform ${
                          cell.isFuture
                            ? 'cursor-default pointer-events-none'
                            : 'cursor-pointer hover:scale-125 focus:outline-none'
                        } ${
                          isSelected
                            ? 'ring-1 ring-amber ring-offset-1 ring-offset-surface'
                            : ''
                        }`}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Readout & Phosphor Legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-line/70 text-xs">
        <div className="font-mono text-ink bg-panel border border-line rounded-lg px-3 py-1.5">
          <span className="text-green mr-2">●</span>
          <span>
            {activeCell.date} · {activeCell.studyMinutes} 分钟 · {activeCell.cardsReviewed} 张闪卡
          </span>
          {activeCell.nodesCompleted > 0 && (
            <span className="text-amber ml-2">· 通关 {activeCell.nodesCompleted} 节点</span>
          )}
        </div>

        <div className="flex items-center gap-1.5 text-[11px] text-muted">
          <span>少 (0m)</span>
          {([0, 1, 2, 3, 4] as const).map((lvl) => (
            <span
              key={`legend-${lvl}`}
              style={getLevelStyle(lvl, false)}
              className="w-3 h-3 rounded-[3px] border inline-block"
              title={
                lvl === 0
                  ? '0 分钟'
                  : lvl === 1
                    ? '1-14 分钟'
                    : lvl === 2
                      ? '15-29 分钟'
                      : lvl === 3
                        ? '30-59 分钟'
                        : '60+ 分钟'
              }
            />
          ))}
          <span>多 (60m+)</span>
        </div>
      </div>
    </section>
  );
};
