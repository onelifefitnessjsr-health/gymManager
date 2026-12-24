import { useId, useLayoutEffect, useRef, useState } from 'react';
import { CalendarDays } from 'lucide-react';
import { formatDate } from '@/utils/dates';
import { SHEET_INPUT_CLASS, SHEET_LABEL_CLASS } from './SheetForm';

function parseDate(text) {
  const match = /^(\d{2})[-/]?(\d{2})[-/]?(\d{4})$/.exec(text);
  if (!match) return '';
  const [, day, month, year] = match;
  const iso = `${year}-${month}-${day}`;
  const date = new Date(iso);
  return Number.isFinite(+date) && date.toISOString().slice(0, 10) === iso ? iso : '';
}

export default function StaffDateInput({
  label, id, name, value, defaultValue, onDateChange, required,
  min = '1900-01-01', max = '9900-12-31',
  className = SHEET_INPUT_CLASS, labelClass = SHEET_LABEL_CLASS, ...attributes
}) {
  const generatedId = useId();
  const fieldId = id || generatedId;
  const textField = useRef(null);
  const picker = useRef(null);
  const [draft, setDraft] = useState(() => ({ text: formatDate(value ?? defaultValue, ''), value }));
  const text = value === draft.value ? draft.text : formatDate(value, '');
  const date = parseDate(text);
  const allowed = date && date >= min && date <= max;
  const error = !text || allowed ? '' : date
    ? `Enter a date from ${formatDate(min)} to ${formatDate(max)}.`
    : 'Enter a valid date in DD-MM-YYYY format.';

  useLayoutEffect(() => {
    textField.current.setCustomValidity(error);
  }, [error]);

  function change(nextText) {
    const nextDate = parseDate(nextText);
    const valid = nextDate && nextDate >= min && nextDate <= max;
    const notify = onDateChange && (valid || (!nextText && !required));
    const nextValue = notify ? nextDate : value;
    setDraft({ text: valid ? formatDate(nextDate) : nextText, value: nextValue });
    if (notify) onDateChange(nextValue);
  }

  function openCalendar() {
    const input = picker.current;
    if (input.showPicker) input.showPicker();
    else input.click();
  }

  return (
    <div className="min-w-0">
      <label htmlFor={fieldId} className={labelClass}>{label}</label>
      <div className="relative">
        <input {...attributes} ref={textField} id={fieldId} type="text" inputMode="numeric" required={required}
          placeholder="DD-MM-YYYY" maxLength={10} value={text} onChange={event => change(event.target.value)}
          className={`${className} min-h-11 min-w-0 pr-11 tabular-nums`} />
        <input type="hidden" name={name} value={allowed ? date : ''} />
        <input ref={picker} type="date" min={min} max={max} value={allowed ? date : ''}
          onChange={event => change(formatDate(event.target.value, ''))} tabIndex={-1} aria-hidden="true"
          className="pointer-events-none absolute right-0 bottom-0 size-px opacity-0" />
        <button type="button" aria-label={`Open ${label.toLowerCase()} calendar`} onClick={openCalendar}
          className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-lg text-(--muted) hover:text-(--foreground)">
          <CalendarDays size={18} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
