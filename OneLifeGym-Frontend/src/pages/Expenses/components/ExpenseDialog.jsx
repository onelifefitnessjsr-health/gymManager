import { useLayoutEffect, useRef, useState } from 'react';
import { formatCurrency } from '@/utils/financeFormat';
import { formatDate } from '@/utils/dates';
import StaffDateInput from '@/components/ui/StaffDateInput';

const field = 'mt-1 block w-full min-w-0 rounded-lg border border-zinc-300 bg-(--panel) p-2.5 text-base font-normal';

export default function ExpenseDialog({ entry, today, save, close }) {
  const dialog = useRef(null);
  const heading = useRef(null);
  const [remove, setRemove] = useState(false);
  const [error, setError] = useState('');
  const editing = !!entry._id;
  useLayoutEffect(() => {
    const node = dialog.current;
    node.showModal();
    return () => node.close();
  }, []);
  useLayoutEffect(() => {
    // Keep the current dialog heading focused when switching to or from confirmation.
    heading.current.focus();
  }, [remove]);

  function submit(event) {
    event.preventDefault();
    if (save.isPending) return;
    if (remove) return save.mutate({ ...entry, remove });
    const values = Object.fromEntries(new FormData(event.currentTarget));
    if (!values.name.trim()) return setError('Enter an expense name.');
    setError('');
    save.mutate({ ...entry, ...values, amount: Number(values.amount) });
  }

  return (
    <dialog ref={dialog} aria-labelledby="expense-title" onCancel={event => {
      event.preventDefault();
      if (!save.isPending) close();
    }} className="m-auto max-h-[90dvh] w-[min(28rem,92vw)] overflow-y-auto rounded-2xl border border-(--edge) bg-(--panel) p-5 shadow-xl">
      <form onSubmit={submit}>
        <h2 id="expense-title" ref={heading} tabIndex={-1} className="mb-5 text-xl font-bold outline-none">
          {remove ? 'Delete expense?' : editing ? 'Edit expense' : 'Add expense'}
        </h2>
        {remove && <p className="mb-4 wrap-anywhere">Deleting {entry.name} will remove {formatCurrency(entry.amount)} from expenses for {formatDate(entry.date)}.</p>}
        <fieldset hidden={remove} disabled={remove || save.isPending} className="min-w-0 space-y-4 text-sm font-medium [&_label]:block">
          <StaffDateInput label="Date" labelClass="block" className={field} name="date" required max={today} defaultValue={entry.date} />
          <label>Name<input className={field} name="name" required maxLength={100} defaultValue={entry.name}/></label>
          <label>Description (optional)<textarea className={field} name="description" rows={3} maxLength={500} defaultValue={entry.description}/></label>
          <label>Amount (₹)<input className={field} name="amount" required type="number" inputMode="decimal" min="0.01" max="99999999" step="0.01" defaultValue={entry.amount}/></label>
        </fieldset>
        {(error || save.isError) && <p role="alert" className="mt-3 text-sm text-red-700">{error || save.error.response?.data?.message || 'Could not confirm the change. Check your connection and retry.'}</p>}
        <div className="mt-6 flex flex-wrap items-center justify-end gap-3 text-sm font-semibold">
          {editing && !remove && <button type="button" disabled={save.isPending} className="mr-auto py-2 text-red-700" onClick={() => { setError(''); save.reset(); setRemove(true); }}>Delete</button>}
          <button disabled={save.isPending} type="button" className="p-2" onClick={() => remove ? setRemove(false) : close()}>Cancel</button>
          <button disabled={save.isPending} className={'px-4 py-3 disabled:opacity-60 ' + (remove ? 'staff-danger' : 'staff-primary')}>
            {save.isPending ? (remove ? 'Deleting…' : 'Saving…') : remove ? 'Delete expense' : 'Save expense'}
          </button>
        </div>
      </form>
    </dialog>
  );
}
