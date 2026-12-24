import StaffPageTitle from "@/components/sidebar/StaffPageTitle";
import { useState } from 'react';
import { ArrowDown, CalendarDays } from 'lucide-react';
import { formatDate } from '@/utils/dates';
import CustomRangeDialog from './CustomRangeDialog';

const periods = [
  ['current_month', 'This Month'],
  ['last_month', 'Last Month'],
  ['last_6_months', 'Last 6 Months'],
  ['last_year', 'Last 12 Months'],
  ['custom', 'Custom'],
];

export default function AnalyticsHeader({ filter, onChange }) {
  const [rangeOpen, setRangeOpen] = useState(false);
  const custom = filter.period === 'custom';

  return (
    <header className="mb-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 sm:mb-5">
      <StaffPageTitle>Analytics</StaffPageTitle>
      <div className="flex w-full flex-wrap items-center justify-between gap-2 sm:w-auto sm:gap-5">
        <div className="flex flex-wrap items-center gap-2">
          <label>
            <span className="sr-only">Financial period</span>
            <select className="min-h-10 border px-2 py-1.5 text-xs font-medium sm:px-3 sm:py-2 sm:text-[13px] sm:leading-5"
              value={rangeOpen ? 'custom' : filter.period} onChange={event => {
                const period = event.target.value;
                if (period === 'custom') setRangeOpen(true);
                else onChange({ period });
              }}>
              {periods.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
          {custom && <button type="button" onClick={() => setRangeOpen(true)}
            aria-label={`Edit custom range from ${formatDate(filter.start)} to ${formatDate(filter.end)}`}
            className="staff-secondary inline-flex min-h-10 items-center gap-1.5 px-2.5 text-xs tabular-nums sm:text-[13px]">
            <CalendarDays size={15} aria-hidden="true" />
            <span className="flex items-center gap-x-1 whitespace-nowrap">
              <time dateTime={filter.start}>{formatDate(filter.start)}</time>
              <span aria-hidden="true">–</span>
              <time dateTime={filter.end}>{formatDate(filter.end)}</time>
            </span>
          </button>}
        </div>
        <a className="inline-flex min-h-10 items-center gap-1 text-xs font-semibold text-(--accent) sm:text-sm" href="#transactions">
          Transactions <ArrowDown size={14} aria-hidden="true"/>
        </a>
      </div>
      {rangeOpen && <CustomRangeDialog range={custom ? filter : undefined} onClose={() => setRangeOpen(false)}
        onApply={dates => { onChange({ period: 'custom', ...dates }); setRangeOpen(false); }} />}
    </header>
  );
}
