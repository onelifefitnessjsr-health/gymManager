import { useId, useRef, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';

const FIRST_YEAR = 1900;
const monthName = new Intl.DateTimeFormat('en-IN', { month: 'long', timeZone: 'UTC' });
const months = Array.from({ length: 12 }, (_, index) => monthName.format(Date.UTC(2000, index, 1)));

export default function ExpenseMonthPicker({ value, max, onChange }) {
  const id = useId();
  const picker = useRef(null);
  const [selectedYear, selectedMonth] = value.split('-').map(Number);
  const lastYear = Number(max.slice(0, 4));
  const [year, setYear] = useState(selectedYear);
  const years = Array.from({ length: lastYear - FIRST_YEAR + 1 }, (_, index) => lastYear - index);

  function selectMonth(month) {
    picker.current.hidePopover();
    onChange(month);
  }

  return (
    <div>
      <span id={id + '-label'} className="mb-1 block">Month</span>
      <button
        type="button"
        aria-labelledby={id + '-label ' + id + '-value'}
        popoverTarget={id}
        onClick={() => setYear(selectedYear)}
        className="expense-month-trigger flex min-h-11 items-center gap-3 rounded-lg border border-zinc-300 bg-(--panel) px-3 py-2 hover:border-(--accent)"
      >
        <span id={id + '-value'}>{months[selectedMonth - 1]} {selectedYear}</span>
        <CalendarDays size={17} aria-hidden="true" className="text-(--muted)"/>
      </button>
      <div
        ref={picker} id={id} popover="auto" role="group" aria-label="Choose expense month"
        className="expense-month-picker rounded-2xl border border-(--edge) bg-(--panel) p-3 text-sm text-(--foreground) shadow-xl"
      >
        <div className="mb-3 flex items-center justify-between gap-2">
          <button type="button" aria-label="Previous year" disabled={year <= FIRST_YEAR}
            onClick={() => setYear(year - 1)} className="expense-year-button">
            <ChevronLeft size={18} aria-hidden="true"/>
          </button>
          <select aria-label="Year" value={year} onChange={event => setYear(Number(event.target.value))}
            className="h-10 min-w-24 border px-3 font-semibold">
            {years.map(option => <option key={option}>{option}</option>)}
          </select>
          <button type="button" aria-label="Next year" disabled={year >= lastYear}
            onClick={() => setYear(year + 1)} className="expense-year-button">
            <ChevronRight size={18} aria-hidden="true"/>
          </button>
        </div>
        <div className="grid grid-cols-3 gap-1">
          {months.map((name, index) => {
            const month = year + '-' + String(index + 1).padStart(2, '0');
            return (
              <button
                key={name} type="button" aria-label={name + ' ' + year}
                aria-pressed={month === value} disabled={month > max} onClick={() => selectMonth(month)}
                className="min-h-11 rounded-lg font-medium enabled:hover:bg-(--control) aria-pressed:bg-(--primary) aria-pressed:text-(--primary-foreground) aria-pressed:enabled:hover:bg-(--primary-hover) disabled:opacity-40"
              >
                {name.slice(0, 3)}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
