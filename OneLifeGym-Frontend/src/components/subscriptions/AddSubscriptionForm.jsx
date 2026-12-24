import { useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { addSubscription, updateSubscription } from '@/api/subscriptions';
import PlanFields from './PlanFields';
import PaymentFields from './PaymentFields';

export default function AddSubscriptionForm({ memberId, original, onSuccess, onCancel, schedule }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const client = useQueryClient();
  const heading = useRef(null);
  useEffect(() => {
    heading.current.focus();
  }, []);

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError('');
    try {
      if (original) await updateSubscription(original._id, { ...fields, updatedAt: original.updatedAt });
      else await addSubscription(memberId, fields);
      toast.success('Subscription saved');
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to save subscription.');
      client.invalidateQueries({ queryKey: ['plans'] });
      if (err.response?.status === 409) {
        client.invalidateQueries({ queryKey: ['subscriptions', memberId] });
      }
    } finally { setBusy(false); }
  }
  return (
    <form onSubmit={submit} className="space-y-4 p-5 text-sm">
      <h3 ref={heading} tabIndex={-1} className="text-base font-semibold text-zinc-900 outline-none">
        {original ? 'Edit subscription' : 'Add or renew subscription'}
      </h3>
      <PlanFields original={original} schedule={schedule}/>
      {(!original || original.source === 'self_registration') && <PaymentFields/>}
      {error && <p role="alert" className="text-red-700">{error}</p>}
      <div className="flex gap-3">
        <button disabled={busy} className="flex-1 staff-primary p-3">{busy ? 'Saving…' : 'Save subscription'}</button>
        <button type="button" disabled={busy} className="staff-secondary p-3" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
