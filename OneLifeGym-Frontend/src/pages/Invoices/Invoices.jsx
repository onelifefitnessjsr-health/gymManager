import StaffPageTitle from "@/components/sidebar/StaffPageTitle";
import { useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { FileText, Search, X } from 'lucide-react';
import { useUser } from '@/app/context/useUser';
import { listInvoices } from '@/api/invoices';
import InvoiceRow from './components/InvoiceRow';

const pageButton = 'staff-secondary min-h-10 px-3 text-[13px] disabled:opacity-50';

export default function Invoices() {
  const { user, scope } = useUser();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [input, setInput] = useState('');
  const heading = useRef(null);
  const query = useQuery({
    queryKey: ['invoices', scope, page, search],
    queryFn: () => listInvoices(page, search),
    enabled: user?.role === 'admin',
  });

  function find(value) {
    setPage(1);
    setSearch(value.trim());
  }

  function changePage(next) {
    setPage(next);
    heading.current.focus({ preventScroll: true });
    heading.current.scrollIntoView({ block: 'start' });
  }

  return (
    <div className="mx-auto max-w-6xl px-4 pb-6 sm:px-6 sm:pb-10">
      <header className="mb-5 grid items-end gap-4 lg:mb-6 lg:grid-cols-[1fr_24rem]">
        <div>
          <StaffPageTitle ref={heading}>Invoices</StaffPageTitle>
          <p className="mt-1.5 text-xs leading-5 text-(--muted) sm:text-[13px]">PDFs show the original plan and payment.</p>
        </div>
        <form role="search" className="flex items-end gap-2" onSubmit={e => { e.preventDefault(); find(input); }}>
          <label className="min-w-0 flex-1 text-xs font-semibold sm:text-[13px]">Invoice number or member ID
            <span className="relative mt-1.5 block">
              <Search size={16} aria-hidden="true" className="pointer-events-none absolute top-3 left-3 text-(--muted)"/>
              <input type="search" value={input} maxLength={80} onChange={e => setInput(e.target.value)}
                placeholder="Exact match" className="block h-10 w-full border pr-2 pl-9 text-[13px] font-normal"/>
            </span>
          </label>
          <button className="staff-primary h-10 px-4 text-[13px] [--primary:#2563eb] [--primary-hover:#1d4ed8] [--primary-foreground:#ffffff]">Search</button>
        </form>
      </header>
      {search && (
        <div className="mb-3 flex items-center justify-between gap-3 text-[13px]">
          <p className="min-w-0 wrap-anywhere text-(--muted)">Results for <strong className="text-(--foreground)">{search}</strong></p>
          <button type="button" className="flex min-h-9 items-center gap-1 text-xs font-semibold text-(--accent)"
            onClick={() => { setInput(''); find(''); }}><X size={15} aria-hidden="true"/>Clear</button>
        </div>
      )}
      {query.isPending ? <p role="status" className="py-6 text-center text-sm text-(--muted)">Loading invoices…</p> : query.isError ?
        <p role="alert" className="py-6 text-center text-sm text-red-700">Could not load invoices. <button className="underline" onClick={() => query.refetch()}>Retry</button></p> :
        <section aria-label="Invoice history">
          {!query.data.rows.length ? (
            <div className="rounded-xl border border-(--edge) px-4 py-10 text-center text-sm text-(--muted)">
              <FileText size={24} className="mx-auto mb-2" aria-hidden="true"/>
              <p>{search ? 'No matching invoices.' : 'No invoices yet.'}</p>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(9.25rem,1.2fr)_1.25fr_1fr_8.25rem_12.5rem] lg:gap-x-4 lg:gap-y-0 lg:overflow-hidden lg:rounded-xl lg:border lg:border-(--edge)">
              <div aria-hidden="true" className="hidden bg-(--control) px-4 py-3 text-xs font-semibold text-(--muted) lg:col-span-full lg:grid lg:grid-cols-subgrid">
                <span>Invoice</span><span>Member</span><span>Plan</span><span className="text-right">Amount</span><span className="text-right">Actions</span>
              </div>
              {query.data.rows.map(row => <InvoiceRow key={row.id} row={row} enabled={row.canSend}/>)}
            </div>
          )}
          {(page > 1 || query.data.hasMore) && (
            <div className="mt-4 flex items-center justify-between gap-2 text-xs">
              <button disabled={page === 1} className={pageButton} onClick={() => changePage(page - 1)}>Previous</button>
              <span aria-live="polite">Page {page}</span>
              <button disabled={!query.data.hasMore} className={pageButton} onClick={() => changePage(page + 1)}>Next</button>
            </div>
          )}
          {!query.data.enabled && query.data.rows.length > 0 && (
            <p className="mt-4 text-center text-xs text-(--muted)">WhatsApp delivery is disabled.</p>
          )}
        </section>}
    </div>
  );
}
