import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { sendInvoice } from '@/api/invoices';

export default function InvoiceDelivery({ row, enabled }) {
  const client = useQueryClient();
  const send = useMutation({
    mutationFn: () => sendInvoice(row.id),
    onSuccess: result => {
      if (result.delivery === 'Accepted') toast.success('Accepted by Fast2SMS. Delivery is unconfirmed.');
      else toast.error(result.delivery === 'Rejected' ? 'Fast2SMS rejected the request.' : 'Check Fast2SMS before resending.');
    },
    onError: error => toast.error(error.response?.data?.message || 'Check Fast2SMS before resending.'),
    onSettled: () => client.invalidateQueries({ queryKey: ['invoices'] })
  });
  function confirmSend() {
    if (window.confirm('Send ' + row.number + ' to the member’s saved WhatsApp number? Confirm their consent first. Each send can incur a charge.')) send.mutate();
  }
  return (
    <div className="col-span-full mt-2 flex flex-wrap items-center justify-between gap-x-3 text-xs text-(--muted) lg:justify-end">
      <span>WhatsApp · {row.delivery}</span>
      {enabled && row.status === 'Current' &&
        <button className="min-h-9 font-semibold text-(--accent) hover:underline disabled:opacity-60" disabled={send.isPending} onClick={confirmSend}>
          {send.isPending ? 'Sending…' : row.delivery === 'Unsent' ? 'Send' : 'Resend'}
        </button>}
    </div>
  );
}
