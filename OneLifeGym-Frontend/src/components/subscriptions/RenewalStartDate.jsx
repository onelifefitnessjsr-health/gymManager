import StaffDateInput from '@/components/ui/StaffDateInput';
import { formatDate } from '@/utils/dates';

export default function RenewalStartDate({ schedule, alreadyScheduled, afterCurrent, onModeChange, day, onDayChange }) {
  const { renewalStart, upcomingStart } = schedule;
  const calendar = (
    <StaffDateInput label="Start date" name="start_date" required value={day} onDateChange={onDayChange} />
  );

  return (
    <div className="space-y-2">
      {renewalStart ? (
        <fieldset className="min-w-0 space-y-2">
          <legend>Start date</legend>
          <div className="grid gap-2 sm:grid-cols-[1fr_2fr]">
            <label className="cursor-pointer rounded-xl border border-gray-200 px-3 py-2.5 has-checked:border-(--accent) has-checked:bg-zinc-50">
              <input type="radio" name="startMode" value="custom" checked={!afterCurrent}
                onChange={() => onModeChange(false)} className="mr-2 accent-(--primary)"/>
              Custom date
            </label>
            <label className="cursor-pointer rounded-xl border border-gray-200 px-3 py-2.5 has-checked:border-(--accent) has-checked:bg-zinc-50 has-disabled:cursor-default has-disabled:text-gray-500">
              <input type="radio" name="startMode" value="afterCurrent" checked={afterCurrent} disabled={alreadyScheduled}
                onChange={() => onModeChange(true)} className="mr-2 accent-black"/>
              After current subscription ends
              <span className="ml-5 block text-xs font-normal text-gray-600">{formatDate(renewalStart)}</span>
            </label>
          </div>
          {afterCurrent ? <input type="hidden" name="start_date" value={renewalStart}/> : calendar}
        </fieldset>
      ) : calendar}
      {upcomingStart && (
        <p className="text-xs text-gray-600">A subscription is already scheduled for {formatDate(upcomingStart)}.</p>
      )}
    </div>
  );
}
