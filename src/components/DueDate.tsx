import { useEffect, useId, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { addDays, addMonths, nextMonday, weekdayOf, weeksOf } from '../store/calendar';
import { formatDay } from '../store/words';

interface DueDateProps {
  value: string;
  today: string;
  onChange: (day: string) => void;
}

// Monday in most countries, Sunday in some. Browsers that don't know it get Monday.
function getFirstWeekday(): number {
  const locale = new Intl.Locale(navigator.language) as Intl.Locale & {
    getWeekInfo?: () => { firstDay: number };
    weekInfo?: { firstDay: number };
  };
  return ((locale.getWeekInfo?.() ?? locale.weekInfo)?.firstDay ?? 1) % 7;
}

const say = (day: string, options: Intl.DateTimeFormatOptions) =>
  new Date(`${day}T12:00`).toLocaleDateString(undefined, options);

function DueDate({ value, today, onChange }: DueDateProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [day, setDay] = useState(today); // the one that the arrow keys stand on
  const box = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const keepFocus = useRef(false);
  const titleId = useId();

  const open = () => {
    setDay(value || today);
    keepFocus.current = true;
    setIsOpen(true);
  };
  const close = () => {
    setIsOpen(false);
    opener.current?.focus();
  };
  const choose = (chosen: string) => {
    onChange(chosen);
    close();
  };

  useEffect(() => {
    if (!isOpen) return;
    const closeOutside = (event: Event) => {
      if (!box.current?.contains(event.target as Node)) setIsOpen(false);
    };
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('focusin', closeOutside);
    sheet.current?.scrollIntoView({ block: 'nearest' });
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('focusin', closeOutside);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !keepFocus.current) return;
    keepFocus.current = false;
    sheet.current?.querySelector<HTMLElement>('[tabindex="0"]')?.focus({ preventScroll: true });
  }, [isOpen, day]);

  const firstWeekday = getFirstWeekday();
  const weeks = weeksOf(day, firstWeekday);

  const moveWithKeys = (event: KeyboardEvent) => {
    const inWeek = (weekdayOf(day) - firstWeekday + 7) % 7;
    const next: Record<string, () => string> = {
      ArrowLeft: () => addDays(day, -1),
      ArrowRight: () => addDays(day, 1),
      ArrowUp: () => addDays(day, -7),
      ArrowDown: () => addDays(day, 7),
      Home: () => addDays(day, -inWeek),
      End: () => addDays(day, 6 - inWeek),
      PageUp: () => addMonths(day, -1),
      PageDown: () => addMonths(day, 1),
    };
    if (!next[event.key]) return;
    event.preventDefault();
    keepFocus.current = true;
    setDay(next[event.key]());
  };

  return (
    <div
      ref={box}
      className="due"
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !isOpen) return;
        event.stopPropagation();
        close();
      }}
    >
      <button
        ref={opener}
        type="button"
        className={value ? 'pill pill--on' : 'pill'}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        onClick={() => (isOpen ? close() : open())}
      >
        <CalendarDays size={18} />
        {value ? `Due ${formatDay(value, today)}` : 'Due date'}
      </button>
      {value && (
        <button type="button" className="pill-clear" onClick={() => onChange('')} aria-label="No due date">
          <X size={18} />
        </button>
      )}

      {isOpen && (
        <div ref={sheet} className="calendar" role="dialog" aria-label="Choose a due date">
          <div className="calendar-quick">
            <button type="button" onClick={() => choose(today)}>Today</button>
            <button type="button" onClick={() => choose(addDays(today, 1))}>Tomorrow</button>
            <button type="button" onClick={() => choose(nextMonday(today))}>Next Monday</button>
          </div>
          <div className="calendar-head">
            <button type="button" onClick={() => setDay(addMonths(day, -1))} aria-label="Previous month">
              <ChevronLeft size={20} />
            </button>
            <strong id={titleId} aria-live="polite">
              {say(day, { month: 'long', year: 'numeric' })}
            </strong>
            <button type="button" onClick={() => setDay(addMonths(day, 1))} aria-label="Next month">
              <ChevronRight size={20} />
            </button>
          </div>
          <table role="grid" aria-labelledby={titleId} onKeyDown={moveWithKeys}>
            <thead>
              <tr>
                {Array.from({ length: 7 }, (_, i) => {
                  const sample = addDays('2028-01-02', firstWeekday + i); // a Sunday
                  return (
                    <th key={i} scope="col" abbr={say(sample, { weekday: 'long' })}>
                      {say(sample, { weekday: 'short' }).slice(0, 2)}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {weeks.map((week, row) => (
                <tr key={row}>
                  {week.map((date, place) => (
                    <td key={place} aria-selected={date ? date === value : undefined}>
                      {date && (
                        <button
                          type="button"
                          tabIndex={date === day ? 0 : -1}
                          aria-label={say(date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                          aria-current={date === today ? 'date' : undefined}
                          className={date < today ? 'is-past' : undefined}
                          onClick={() => choose(date)}
                        >
                          {Number(date.slice(8))}
                        </button>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default DueDate;
