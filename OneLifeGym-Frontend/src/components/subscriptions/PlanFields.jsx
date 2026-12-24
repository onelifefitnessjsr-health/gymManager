import { useState } from 'react';
import { usePlans } from '@/api/plans';
import { useUser } from '@/app/context/useUser';
import { gymDay, previewEnd, priceText, termText } from '@/utils/plans';
import { SheetField, SHEET_INPUT_CLASS as input } from '@/components/ui/SheetForm';
import StaffDateInput from '@/components/ui/StaffDateInput';
import { formatDate } from '@/utils/dates';
import RenewalStartDate from './RenewalStartDate';

const token = p => p._id + ':' + p.version;

export default function PlanFields({ original, requested, schedule, firstMembership = false }) {
  const { user } = useUser();
  const admin = user.role === 'admin';
  const { data = [], isLoading, isError, refetch } = usePlans();
  const [choice, setChoice] = useState(original ? 'original' : requested ? requested.planId + ':' + requested.version : '');
  const renewalStart = schedule?.renewalStart;
  const alreadyScheduled = Boolean(renewalStart && schedule.upcomingStart === renewalStart);
  const [afterCurrent, setAfterCurrent] = useState(Boolean(renewalStart && !alreadyScheduled));
  const [customDay, setCustomDay] = useState(() => {
    if (original) return original.start_date.slice(0, 10);
    if (alreadyScheduled) return new Date(Date.parse(schedule.latestEnd) + 86400000).toISOString().slice(0, 10);
    return renewalStart || gymDay();
  });
  const day = afterCurrent ? renewalStart : customDay;
  const [extra, setExtra] = useState(original?.extra_days || 0);
  const [discount, setDiscount] = useState(original?.discount || 0);
  const [override, setOverride] = useState('');
  const [applyFee, setApplyFee] = useState(false);
  const [fee, setFee] = useState('');
  const current = choice === 'original';
  const plan = current ? original : data.find(p => token(p) === choice);
  const keepsValidity = current && day === original.start_date.slice(0, 10) && Number(extra) === (original.extra_days || 0);
  const end = keepsValidity ? original.end_date.slice(0, 10) : previewEnd(day, plan, extra);
  const registrationFee = original?.registrationFee ?? (applyFee ? Number(fee) : 0);
  const paise = value => Math.round(Number(value || 0) * 100);
  const amount = plan && priceText((Math.max(0, paise(plan.price) - paise(discount)) + paise(registrationFee)) / 100);
  return (
    <div className="space-y-3 text-sm text-zinc-800 [&_label]:block [&_input]:mt-1">
      {isError && <p role="alert">Could not load plans. <button type="button" className="underline" onClick={() => refetch()}>Retry</button></p>}
      {!isLoading && !isError && !data.length && <p role="status" className="rounded-lg bg-amber-50 p-3 text-amber-900">
        {admin ? 'No active plans. Create or resume a plan under Plans.' : 'Ask the admin to activate a plan before onboarding.'}
      </p>}
      {choice && !plan && !isLoading && <p role="alert" className="text-amber-800">The selected plan changed or is unavailable. Choose again.</p>}
      <SheetField label="Membership plan" required>
        <select required className={input} value={plan ? choice : ''} onChange={e => {
          const keep = e.target.value === 'original';
          setChoice(e.target.value);
          setDiscount(keep ? original.discount : 0);
          setExtra(keep ? original.extra_days : 0);
          setOverride('');
        }}>
          <option value="">{isLoading ? 'Loading…' : 'Select an active plan'}</option>
          {original && <option value="original">Keep {original.plan} · v{original.version}</option>}
          {data.map(p => <option key={p._id} value={token(p)}>{p.name} · {termText(p)} · {priceText(p.price)}</option>)}
        </select>
      </SheetField>
      {admin && schedule && (
        <RenewalStartDate
          schedule={schedule}
          alreadyScheduled={alreadyScheduled}
          afterCurrent={afterCurrent}
          onModeChange={setAfterCurrent}
          day={day}
          onDayChange={setCustomDay}
        />
      )}
      {plan && <>
        {!current && <><input type="hidden" name="planId" value={plan._id}/><input type="hidden" name="version" value={plan.version}/></>}
        <div className="break-words text-sm">{plan.name || plan.plan} · {termText(plan)} · {priceText(plan.price)}</div>
        {admin && <div className="grid gap-3 min-[440px]:grid-cols-2">
          {!schedule && <StaffDateInput label="Start date" labelClass="block" name="start_date" required
            value={day} onDateChange={date => { setCustomDay(date); setOverride(''); }} />}
          <label>Extra days<input className={input} type="number" min="0" max="36525" name="extra_days" value={extra} onChange={e => { setExtra(e.target.value); setOverride(''); }}/></label>
          <label>Discount (₹)<input className={input} type="number" min="0" step="0.01" max={plan.price} name="discount" value={discount} onChange={e => setDiscount(e.target.value)}/></label>
          {original && <StaffDateInput label="Expiry date" labelClass="block" name="end_date" required
            min={day} value={override || end} onDateChange={setOverride} />}
        </div>}
        {admin && firstMembership && (
          <div>
            <label><input type="checkbox" checked={applyFee} onChange={e => setApplyFee(e.target.checked)} className="mr-2"/>Apply registration fee</label>
            {applyFee && <label className="mt-2">Registration fee (₹)
              <input className={input} type="number" name="registrationFee" required min="0" max="99999999" step="0.01"
                value={fee} onChange={e => setFee(e.target.value)}/>
            </label>}
          </div>
        )}
        <div className="rounded-xl bg-zinc-100 p-3">
          {registrationFee > 0 && <p className="mb-1 text-xs">Includes {priceText(registrationFee)} registration fee</p>}
          <p className="font-bold">Total {amount}</p>
          <p className="mt-1 text-xs">Starts {formatDate(day)} · Valid through {formatDate(override || end)}</p>
        </div>
      </>}
    </div>
  );
}
