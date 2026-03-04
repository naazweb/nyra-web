import { useState, useCallback } from 'react';
import './Calendar.css';

export interface PeriodEntry {
  id: string;
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
  flow: 'light' | 'medium' | 'heavy' | 'spotting';
}

interface CalendarProps {
  entries: PeriodEntry[];
  onRangeSelected: (start: string, end: string) => void;
  ovulationStart?: string;
  ovulationEnd?: string;
  nextPeriodStart?: string;
  nextPeriodEnd?: string;
}

const DAYS_OF_WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

function toYMD(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseYMD(ymd: string): Date {
  const [y, m, d] = ymd.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function isBetween(date: string, start: string, end: string): boolean {
  return date >= start && date <= end;
}

export default function Calendar({
  entries,
  onRangeSelected,
  ovulationStart,
  ovulationEnd,
  nextPeriodStart,
  nextPeriodEnd,
}: CalendarProps) {
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth()); // 0-indexed

  // Selection state
  const [selStart, setSelStart] = useState<string | null>(null);
  const [selEnd, setSelEnd] = useState<string | null>(null);
  const [hoveredDate, setHoveredDate] = useState<string | null>(null);

  const prevMonth = () => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1); }
    else setViewMonth(m => m - 1);
  };

  const nextMonth = () => {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1); }
    else setViewMonth(m => m + 1);
  };

  // Build grid of days
  const firstDayOfMonth = new Date(viewYear, viewMonth, 1);
  const firstWeekday = firstDayOfMonth.getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const todayYMD = toYMD(today);

  const handleDayClick = useCallback((ymd: string) => {
    if (!selStart || (selStart && selEnd)) {
      // Start a new selection
      setSelStart(ymd);
      setSelEnd(null);
    } else {
      // Complete the selection
      const start = selStart <= ymd ? selStart : ymd;
      const end = selStart <= ymd ? ymd : selStart;
      setSelStart(start);
      setSelEnd(end);
      onRangeSelected(start, end);
    }
  }, [selStart, selEnd, onRangeSelected]);

  const getDateStatus = (ymd: string) => {
    // Check if in any logged period
    for (const e of entries) {
      if (isBetween(ymd, e.startDate, e.endDate)) return e.flow;
    }
    return null;
  };

  const getOvulationStatus = (ymd: string): 'ovulation' | 'next-period' | null => {
    if (ovulationStart && ovulationEnd && isBetween(ymd, ovulationStart, ovulationEnd))
      return 'ovulation';
    if (nextPeriodStart && nextPeriodEnd && isBetween(ymd, nextPeriodStart, nextPeriodEnd))
      return 'next-period';
    return null;
  };

  const getSelectionStatus = (ymd: string): 'sel-start' | 'sel-end' | 'sel-mid' | 'sel-hover' | null => {
    if (!selStart) return null;

    const hoverEnd = selEnd ?? hoveredDate;

    if (selStart && !selEnd) {
      if (ymd === selStart) return 'sel-start';
      if (hoverEnd && selStart <= hoverEnd) {
        if (ymd > selStart && ymd < hoverEnd) return 'sel-mid';
        if (ymd === hoverEnd) return 'sel-hover';
      } else if (hoverEnd && selStart > hoverEnd) {
        if (ymd < selStart && ymd > hoverEnd) return 'sel-mid';
        if (ymd === hoverEnd) return 'sel-hover';
      }
      return null;
    }

    if (selStart && selEnd) {
      if (ymd === selStart) return 'sel-start';
      if (ymd === selEnd) return 'sel-end';
      if (isBetween(ymd, selStart, selEnd)) return 'sel-mid';
    }
    return null;
  };

  // Build calendar cells (with empty leading cells)
  const cells: (string | null)[] = [
    ...Array(firstWeekday).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => {
      const d = new Date(viewYear, viewMonth, i + 1);
      return toYMD(d);
    }),
  ];

  // Pad to full weeks
  while (cells.length % 7 !== 0) cells.push(null);

  const weeks: (string | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) {
    weeks.push(cells.slice(i, i + 7));
  }

  const flowColors: Record<string, string> = {
    light: '#f48fb1',
    medium: '#e8517a',
    heavy: '#c2185b',
    spotting: '#ce93d8',
  };

  return (
    <div className="calendar">
      {/* Header */}
      <div className="calendar-header">
        <button className="cal-nav-btn" onClick={prevMonth} aria-label="Previous month">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6"/>
          </svg>
        </button>
        <div className="cal-month-label">
          <span className="cal-month-name">{MONTHS[viewMonth]}</span>
          <span className="cal-year">{viewYear}</span>
        </div>
        <button className="cal-nav-btn" onClick={nextMonth} aria-label="Next month">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="9 18 15 12 9 6"/>
          </svg>
        </button>
      </div>

      {/* Day of week labels */}
      <div className="cal-dow-row">
        {DAYS_OF_WEEK.map(d => (
          <div key={d} className="cal-dow-cell">{d}</div>
        ))}
      </div>

      {/* Weeks */}
      <div className="cal-grid">
        {weeks.map((week, wi) => (
          <div key={wi} className="cal-week">
            {week.map((ymd, di) => {
              if (!ymd) {
                return <div key={di} className="cal-day cal-day--empty" />;
              }

              const flow = getDateStatus(ymd);
              const ovulStatus = getOvulationStatus(ymd);
              const selStatus = getSelectionStatus(ymd);
              const isToday = ymd === todayYMD;
              const isFuture = ymd > todayYMD;

              const dayClasses = [
                'cal-day',
                isToday ? 'cal-day--today' : '',
                isFuture ? 'cal-day--future' : '',
                flow ? `cal-day--flow cal-day--flow-${flow}` : '',
                !flow && ovulStatus ? `cal-day--${ovulStatus}` : '',
                selStatus ? `cal-day--${selStatus}` : '',
              ].filter(Boolean).join(' ');

              const dayNum = parseYMD(ymd).getDate();

              return (
                <div
                  key={ymd}
                  className={dayClasses}
                  style={flow ? { '--flow-color': flowColors[flow] } as React.CSSProperties : undefined}
                  onClick={() => !isFuture && handleDayClick(ymd)}
                  onMouseEnter={() => selStart && !selEnd && setHoveredDate(ymd)}
                  onMouseLeave={() => setHoveredDate(null)}
                  title={
                    flow
                      ? `Flow: ${flow}`
                      : ovulStatus === 'ovulation'
                      ? 'Ovulation window'
                      : ovulStatus === 'next-period'
                      ? 'Predicted next period'
                      : undefined
                  }
                >
                  <span className="cal-day-num">{dayNum}</span>
                  {flow && <span className="cal-day-dot" />}
                  {!flow && ovulStatus === 'ovulation' && <span className="cal-day-dot cal-day-dot--ovulation" />}
                  {!flow && ovulStatus === 'next-period' && <span className="cal-day-dot cal-day-dot--next-period" />}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {/* Selection hint */}
      <div className="cal-hint">
        {!selStart && <span>Tap a day to start selecting your period dates</span>}
        {selStart && !selEnd && <span>Tap the end date to complete your selection</span>}
        {selStart && selEnd && (
          <span>
            Selected: <strong>{parseYMD(selStart).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</strong>
            {' → '}
            <strong>{parseYMD(selEnd).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</strong>
          </span>
        )}
      </div>
    </div>
  );
}
