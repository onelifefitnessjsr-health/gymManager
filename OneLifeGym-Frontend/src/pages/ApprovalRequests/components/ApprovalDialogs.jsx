import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import toast from 'react-hot-toast';
import EditMemberModal from '@/components/members/EditMemberModal';
import SheetModal from '@/components/ui/SheetModal';
import PlanFields from '@/components/subscriptions/PlanFields';
import PaymentFields from '@/components/subscriptions/PaymentFields';
import { approveUser } from '@/api/approvals';

export default function ApprovalDialogs({ type, request, onClose, onRefresh }) {
  const client = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  if (type === 'member') return <EditMemberModal isOpen member={request} onClose={onClose}
    onSave={() => onRefresh()} onUnavailable={() => { onClose(); onRefresh(); }}/>;
  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    try {
      await approveUser(request._id, { ...fields, updatedAt: request.updatedAt });
      onClose();
      await onRefresh(request._id, true);
      toast.success('Member approved');
    } catch (err) {
      if (err.response?.status === 409) client.invalidateQueries({ queryKey: ['plans'] });
      setError(err.response?.data?.message || 'Could not approve this request.');
      await onRefresh();
    } finally { setBusy(false); }
  }
  return (
    <SheetModal title="Approve membership" onClose={() => !busy && onClose()}>
      <form onSubmit={submit} className="space-y-4 overflow-y-auto p-5 text-sm">
        <p className="font-semibold [overflow-wrap:anywhere]">{request.name}</p>
        {request.requestedPlan && <p className="break-words">Requested {request.requestedPlan.plan} · ₹{request.requestedPlan.price}</p>}
        <PlanFields requested={request.requestedPlan} firstMembership/>
        {request.whatsappOptIn && <p className="text-xs text-zinc-600">Member opted in to WhatsApp updates and invoices.</p>}
        <PaymentFields/>
        <p className="text-xs text-zinc-600">Approve after receiving the full payment.</p>
        {error && <p role="alert" className="text-red-700">{error}</p>}
        <button disabled={busy} className="w-full staff-primary p-3">{busy ? 'Approving…' : 'Approve and assign plan'}</button>
      </form>
    </SheetModal>
  );
}
