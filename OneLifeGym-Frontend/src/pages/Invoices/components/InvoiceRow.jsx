import { useState } from 'react';
import { Download, LoaderCircle, Printer } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { formatCurrency } from '@/utils/financeFormat';
import { formatDate } from '@/utils/dates';
import { loadInvoice } from '@/api/invoices';
import InvoiceDelivery from './InvoiceDelivery';

export default function InvoiceRow({ row, enabled }) {
  const [busy, setBusy] = useState(null);
  async function open(download) {
    if (busy) return;
    const tab = download ? null : window.open('about:blank', '_blank');
    if (!download && !tab) return toast.error('Allow pop-ups or download the PDF to print.');
    if (tab) tab.opener = null;
    setBusy(download ? 'download' : 'view');
    try {
      const url = await loadInvoice(row.id);
      setTimeout(() => URL.revokeObjectURL(url), 120000);
      if (download) {
        const link = document.createElement('a');
        link.href = url;
        link.download = row.number.replaceAll('/', '-') + '.pdf';
        link.click();
      } else if (!tab.closed) tab.location.replace(url);
    } catch {
      tab?.close();
      toast.error('Could not open this invoice. Please retry.');
    } finally { setBusy(null); }
  }
  return (
    <article aria-label={row.number}
      className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] gap-x-2 rounded-xl border border-(--edge) bg-(--panel) p-3.5 text-[13px] wrap-anywhere sm:p-4 sm:max-lg:grid-rows-[auto_auto_1fr_auto] lg:col-span-full lg:grid-cols-subgrid lg:items-center lg:gap-x-4 lg:rounded-none lg:border-0 lg:border-t lg:hover:bg-(--control)">
      <div className="min-w-0">
        <h2 className="font-semibold tabular-nums">{row.number}</h2>
        <p className="mt-0.5 text-xs text-(--muted)">{formatDate(row.issued)}</p>
        {row.status !== 'Current' && <p className="mt-1.5 w-fit rounded-md bg-amber-50 px-2 py-1 text-[11px] font-semibold text-amber-900">{row.status}</p>}
      </div>
      <div className="col-span-full mt-3 flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5 lg:col-span-1 lg:mt-0 lg:block">
        <p className="font-semibold">{row.member}</p>
        <p className="text-xs text-(--muted) lg:mt-0.5">ID {row.serial}</p>
      </div>
      <p className="col-span-full mt-0.5 text-xs font-medium text-(--muted) lg:col-span-1 lg:mt-0 lg:text-[13px]">{row.plan}</p>
      <p className="col-start-2 row-start-1 text-right text-sm font-bold tabular-nums lg:col-auto lg:row-auto lg:font-semibold">
        {formatCurrency(row.total)}
      </p>
      <div className="col-span-full mt-3 grid grid-cols-2 gap-2 text-xs lg:col-span-1 lg:mt-0 lg:grid-cols-[auto_2.5rem] lg:justify-end">
        <button disabled={!!busy} onClick={() => open(false)}
          className="staff-primary inline-flex min-h-10 items-center justify-center gap-1.5 px-2 disabled:opacity-60 lg:px-3">
          {busy === 'view' ? <LoaderCircle size={15} className="animate-spin" aria-hidden="true"/> : <Printer size={15} aria-hidden="true"/>}
          View / Print
        </button>
        <button disabled={!!busy} onClick={() => open(true)} title="Download PDF"
          className="staff-secondary inline-flex min-h-10 items-center justify-center gap-1.5 px-2 disabled:opacity-60">
          {busy === 'download' ? <LoaderCircle size={15} className="animate-spin" aria-hidden="true"/> : <Download size={15} aria-hidden="true"/>}
          <span className="lg:sr-only">Download</span>
        </button>
      </div>
      {(enabled || row.delivery !== 'Unsent') && <InvoiceDelivery row={row} enabled={enabled}/>}
    </article>
  );
}
